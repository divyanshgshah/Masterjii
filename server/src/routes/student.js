import { Router } from 'express';
import { db } from '../db.js';
import { authRequired, studentRequired } from '../middleware/auth.js';
import { getCourseWithContent, isEnrolled } from '../utils/helpers.js';

const router = Router();

router.use(authRequired, studentRequired);

router.get('/catalog', (_req, res) => {
  const courses = db.prepare(
    'SELECT id, title, description, price, image_url, created_at FROM courses WHERE published = 1 ORDER BY created_at DESC'
  ).all();
  res.json({ courses });
});

router.get('/my-courses', (req, res) => {
  const courses = db.prepare(`
    SELECT c.id, c.title, c.description, c.price, c.image_url, e.enrolled_at
    FROM enrollments e
    JOIN courses c ON c.id = e.course_id
    WHERE e.user_id = ?
    ORDER BY e.enrolled_at DESC
  `).all(req.user.id);

  const progressStmt = db.prepare(`
    SELECT COUNT(*) as total FROM lessons l
    JOIN modules m ON m.id = l.module_id
    WHERE m.course_id = ?
  `);
  const completedStmt = db.prepare(`
    SELECT COUNT(*) as done FROM lesson_progress lp
    JOIN lessons l ON l.id = lp.lesson_id
    JOIN modules m ON m.id = l.module_id
    WHERE lp.user_id = ? AND m.course_id = ?
  `);

  const enriched = courses.map((c) => {
    const total = progressStmt.get(c.id).total;
    const done = completedStmt.get(req.user.id, c.id).done;
    return {
      ...c,
      progress: total ? Math.round((done / total) * 100) : 0,
      lessonsTotal: total,
      lessonsCompleted: done,
    };
  });

  res.json({ courses: enriched });
});

router.get('/courses/:courseId', (req, res) => {
  const { courseId } = req.params;
  const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(courseId);
  if (!course) return res.status(404).json({ error: 'Course not found' });

  const enrolled = isEnrolled(req.user.id, courseId);
  if (!course.published && !enrolled && req.user.role !== 'admin') {
    return res.status(404).json({ error: 'Course not found' });
  }

  if (!enrolled) {
    return res.json({
      course: {
        id: course.id,
        title: course.title,
        description: course.description,
        price: course.price,
        image_url: course.image_url,
        published: !!course.published,
        enrolled: false,
      },
    });
  }

  const full = getCourseWithContent(courseId);
  const completed = db.prepare(
    'SELECT lesson_id FROM lesson_progress WHERE user_id = ?'
  ).all(req.user.id).map((r) => r.lesson_id);

  full.enrolled = true;
  full.modules = full.modules.map((m) => ({
    ...m,
    lessons: m.lessons.map((l) => ({
      ...l,
      completed: completed.includes(l.id),
    })),
  }));

  res.json({ course: full });
});

router.post('/lessons/:lessonId/complete', (req, res) => {
  const { lessonId } = req.params;
  const lesson = db.prepare(`
    SELECT l.*, m.course_id FROM lessons l
    JOIN modules m ON m.id = l.module_id
    WHERE l.id = ?
  `).get(lessonId);

  if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
  if (!isEnrolled(req.user.id, lesson.course_id)) {
    return res.status(403).json({ error: 'Not enrolled in this course' });
  }

  db.prepare(`
    INSERT INTO lesson_progress (user_id, lesson_id, completed_at)
    VALUES (?, ?, unixepoch())
    ON CONFLICT(user_id, lesson_id) DO UPDATE SET completed_at = unixepoch()
  `).run(req.user.id, lessonId);

  res.json({ success: true });
});

router.get('/payments', (req, res) => {
  const payments = db.prepare(`
    SELECT o.*, c.title as course_title
    FROM orders o
    JOIN courses c ON c.id = o.course_id
    WHERE o.user_id = ?
    ORDER BY o.created_at DESC
  `).all(req.user.id);
  res.json({ payments });
});

export default router;
