import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { v4 as uuid } from 'uuid';
import bcrypt from 'bcryptjs';
import { db, uploadsDir } from '../db.js';
import { authRequired, adminRequired } from '../middleware/auth.js';
import { sanitizeUser } from '../utils/helpers.js';

const router = Router();
router.use(authRequired, adminRequired);

const storage = multer.diskStorage({
  destination: (req, _file, cb) => {
    const sub = req.uploadSubdir || 'misc';
    const dir = path.join(uploadsDir, sub);
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuid()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 },
});

// ——— Dashboard stats ———
router.get('/stats', (_req, res) => {
  const students = db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'student'").get().c;
  const courses = db.prepare('SELECT COUNT(*) as c FROM courses').get().c;
  const enrollments = db.prepare('SELECT COUNT(*) as c FROM enrollments').get().c;
  const revenue = db.prepare("SELECT COALESCE(SUM(amount), 0) as total FROM orders WHERE status = 'paid'").get().total;
  res.json({ students, courses, enrollments, revenue });
});

// ——— Students ———
router.get('/students', (req, res) => {
  const { q } = req.query;
  let students;
  if (q) {
    const term = `%${q}%`;
    students = db.prepare(`
      SELECT id, email, name, phone, role, created_at FROM users
      WHERE role = 'student' AND (name LIKE ? OR email LIKE ? OR phone LIKE ?)
      ORDER BY created_at DESC
    `).all(term, term, term);
  } else {
    students = db.prepare(
      "SELECT id, email, name, phone, role, created_at FROM users WHERE role = 'student' ORDER BY created_at DESC"
    ).all();
  }
  res.json({ students });
});

router.get('/students/:id', (req, res) => {
  const user = db.prepare("SELECT * FROM users WHERE id = ? AND role = 'student'").get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Student not found' });
  const enrollments = db.prepare(`
    SELECT e.*, c.title as course_title FROM enrollments e
    JOIN courses c ON c.id = e.course_id WHERE e.user_id = ?
  `).all(req.params.id);
  res.json({ student: sanitizeUser(user), enrollments });
});

router.patch('/students/:id', (req, res) => {
  const { name, phone, email } = req.body;
  const user = db.prepare("SELECT * FROM users WHERE id = ? AND role = 'student'").get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Student not found' });

  if (email && email !== user.email) {
    const dup = db.prepare('SELECT id FROM users WHERE email = ? AND id != ?').get(email.toLowerCase(), req.params.id);
    if (dup) return res.status(409).json({ error: 'Email already in use' });
  }

  db.prepare('UPDATE users SET name = ?, phone = ?, email = ? WHERE id = ?').run(
    name ?? user.name,
    phone ?? user.phone,
    (email ?? user.email).toLowerCase(),
    req.params.id
  );
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  res.json({ student: sanitizeUser(updated) });
});

router.delete('/students/:id', (req, res) => {
  const result = db.prepare("DELETE FROM users WHERE id = ? AND role = 'student'").run(req.params.id);
  if (!result.changes) return res.status(404).json({ error: 'Student not found' });
  res.json({ success: true });
});

// ——— Courses ———
router.get('/courses', (_req, res) => {
  const courses = db.prepare('SELECT * FROM courses ORDER BY created_at DESC').all().map((c) => ({
    ...c,
    published: !!c.published,
  }));
  res.json({ courses });
});

router.post('/courses', (req, res) => {
  const { title, description, price, image_url, published } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });
  const id = uuid();
  db.prepare(`
    INSERT INTO courses (id, title, description, price, image_url, published)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, title, description || '', price || 0, image_url || null, published ? 1 : 0);
  const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(id);
  res.status(201).json({ course: { ...course, published: !!course.published } });
});

router.patch('/courses/:id', (req, res) => {
  const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(req.params.id);
  if (!course) return res.status(404).json({ error: 'Course not found' });
  const { title, description, price, image_url, published } = req.body;
  db.prepare(`
    UPDATE courses SET title = ?, description = ?, price = ?, image_url = ?, published = ?, updated_at = unixepoch()
    WHERE id = ?
  `).run(
    title ?? course.title,
    description ?? course.description,
    price ?? course.price,
    image_url ?? course.image_url,
    published !== undefined ? (published ? 1 : 0) : course.published,
    req.params.id
  );
  const updated = db.prepare('SELECT * FROM courses WHERE id = ?').get(req.params.id);
  res.json({ course: { ...updated, published: !!updated.published } });
});

router.delete('/courses/:id', (req, res) => {
  const result = db.prepare('DELETE FROM courses WHERE id = ?').run(req.params.id);
  if (!result.changes) return res.status(404).json({ error: 'Course not found' });
  res.json({ success: true });
});

// ——— Modules ———
router.post('/courses/:courseId/modules', (req, res) => {
  const { title, sort_order } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });
  const course = db.prepare('SELECT id FROM courses WHERE id = ?').get(req.params.courseId);
  if (!course) return res.status(404).json({ error: 'Course not found' });
  const id = uuid();
  db.prepare('INSERT INTO modules (id, course_id, title, sort_order) VALUES (?, ?, ?, ?)').run(
    id, req.params.courseId, title, sort_order ?? 0
  );
  res.status(201).json({ module: db.prepare('SELECT * FROM modules WHERE id = ?').get(id) });
});

router.patch('/modules/:id', (req, res) => {
  const mod = db.prepare('SELECT * FROM modules WHERE id = ?').get(req.params.id);
  if (!mod) return res.status(404).json({ error: 'Module not found' });
  const { title, sort_order } = req.body;
  db.prepare('UPDATE modules SET title = ?, sort_order = ? WHERE id = ?').run(
    title ?? mod.title, sort_order ?? mod.sort_order, req.params.id
  );
  res.json({ module: db.prepare('SELECT * FROM modules WHERE id = ?').get(req.params.id) });
});

router.delete('/modules/:id', (req, res) => {
  const result = db.prepare('DELETE FROM modules WHERE id = ?').run(req.params.id);
  if (!result.changes) return res.status(404).json({ error: 'Module not found' });
  res.json({ success: true });
});

// ——— Lessons + file upload ———
router.post('/modules/:moduleId/lessons', (req, res, next) => {
  req.uploadSubdir = 'lessons';
  next();
}, upload.single('file'), (req, res) => {
  const { title, type, content, sort_order, duration_seconds } = req.body;
  if (!title || !type) return res.status(400).json({ error: 'Title and type are required' });
  const mod = db.prepare('SELECT * FROM modules WHERE id = ?').get(req.params.moduleId);
  if (!mod) return res.status(404).json({ error: 'Module not found' });

  let file_path = null;
  if (req.file) {
    file_path = path.join('lessons', req.file.filename).replace(/\\/g, '/');
  }

  const id = uuid();
  db.prepare(`
    INSERT INTO lessons (id, module_id, title, type, file_path, content, sort_order, duration_seconds)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, req.params.moduleId, title, type, file_path, content || null, sort_order ?? 0, duration_seconds || null);

  const lesson = db.prepare('SELECT * FROM lessons WHERE id = ?').get(id);
  res.status(201).json({
    lesson: { ...lesson, file_url: lesson.file_path ? `/api/files/${lesson.file_path}` : null },
  });
});

router.patch('/lessons/:id', (req, res, next) => {
  req.uploadSubdir = 'lessons';
  next();
}, upload.single('file'), (req, res) => {
  const lesson = db.prepare('SELECT * FROM lessons WHERE id = ?').get(req.params.id);
  if (!lesson) return res.status(404).json({ error: 'Lesson not found' });

  const { title, type, content, sort_order, duration_seconds } = req.body;
  let file_path = lesson.file_path;
  if (req.file) {
    if (lesson.file_path) {
      const oldPath = path.join(uploadsDir, lesson.file_path);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }
    file_path = path.join('lessons', req.file.filename).replace(/\\/g, '/');
  }

  db.prepare(`
    UPDATE lessons SET title = ?, type = ?, file_path = ?, content = ?, sort_order = ?, duration_seconds = ?
    WHERE id = ?
  `).run(
    title ?? lesson.title,
    type ?? lesson.type,
    file_path,
    content !== undefined ? content : lesson.content,
    sort_order ?? lesson.sort_order,
    duration_seconds ?? lesson.duration_seconds,
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM lessons WHERE id = ?').get(req.params.id);
  res.json({
    lesson: { ...updated, file_url: updated.file_path ? `/api/files/${updated.file_path}` : null },
  });
});

router.delete('/lessons/:id', (req, res) => {
  const lesson = db.prepare('SELECT * FROM lessons WHERE id = ?').get(req.params.id);
  if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
  if (lesson.file_path) {
    const fp = path.join(uploadsDir, lesson.file_path);
    if (fs.existsSync(fp)) fs.unlinkSync(fp);
  }
  db.prepare('DELETE FROM lessons WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

router.get('/courses/:id/full', (req, res) => {
  const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(req.params.id);
  if (!course) return res.status(404).json({ error: 'Course not found' });
  const modules = db.prepare('SELECT * FROM modules WHERE course_id = ? ORDER BY sort_order').all(req.params.id);
  const lessonsStmt = db.prepare('SELECT * FROM lessons WHERE module_id = ? ORDER BY sort_order');
  res.json({
    course: {
      ...course,
      published: !!course.published,
      modules: modules.map((m) => ({
        ...m,
        lessons: lessonsStmt.all(m.id).map((l) => ({
          ...l,
          file_url: l.file_path ? `/api/files/${l.file_path}` : null,
        })),
      })),
    },
  });
});

// ——— Payments & enrollments ———
router.get('/payments', (_req, res) => {
  const payments = db.prepare(`
    SELECT o.*, u.name as student_name, u.email as student_email, c.title as course_title
    FROM orders o
    JOIN users u ON u.id = o.user_id
    JOIN courses c ON c.id = o.course_id
    ORDER BY o.created_at DESC
  `).all();
  res.json({ payments });
});

router.get('/enrollments', (_req, res) => {
  const enrollments = db.prepare(`
    SELECT e.*, u.name as student_name, u.email as student_email, c.title as course_title
    FROM enrollments e
    JOIN users u ON u.id = e.user_id
    JOIN courses c ON c.id = e.course_id
    ORDER BY e.enrolled_at DESC
  `).all();
  res.json({ enrollments });
});

router.post('/enroll', (req, res) => {
  const { userId, courseId } = req.body;
  if (!userId || !courseId) return res.status(400).json({ error: 'userId and courseId required' });
  const exists = db.prepare('SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?').get(userId, courseId);
  if (exists) return res.status(400).json({ error: 'Already enrolled' });
  db.prepare('INSERT INTO enrollments (id, user_id, course_id) VALUES (?, ?, ?)').run(uuid(), userId, courseId);
  res.status(201).json({ success: true });
});

export default router;
