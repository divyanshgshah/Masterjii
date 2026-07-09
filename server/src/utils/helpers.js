import { db } from '../db.js';

export function isEnrolled(userId, courseId) {
  const row = db.prepare(
    'SELECT 1 FROM enrollments WHERE user_id = ? AND course_id = ?'
  ).get(userId, courseId);
  return !!row;
}

export function getCourseWithContent(courseId) {
  const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(courseId);
  if (!course) return null;

  const modules = db.prepare(
    'SELECT * FROM modules WHERE course_id = ? ORDER BY sort_order, title'
  ).all(courseId);

  const lessonsStmt = db.prepare(
    'SELECT * FROM lessons WHERE module_id = ? ORDER BY sort_order, title'
  );

  return {
    ...course,
    published: !!course.published,
    modules: modules.map((m) => ({
      ...m,
      lessons: lessonsStmt.all(m.id).map((l) => ({
        ...l,
        file_url: l.file_path ? `/api/files/${l.file_path}` : null,
      })),
    })),
  };
}

export function sanitizeUser(row) {
  if (!row) return null;
  const { password_hash, reset_token, reset_expires, ...user } = row;
  return user;
}
