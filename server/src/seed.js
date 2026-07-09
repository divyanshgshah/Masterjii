import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';
import { db } from './db.js';

const adminEmail = (process.env.ADMIN_EMAIL || 'admin@masterjii.com').toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';

const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(adminEmail);
if (existing) {
  console.log('Admin user already exists:', adminEmail);
} else {
  const id = uuid();
  db.prepare(
    'INSERT INTO users (id, email, password_hash, name, role) VALUES (?, ?, ?, ?, ?)'
  ).run(id, adminEmail, bcrypt.hashSync(adminPassword, 10), 'Master Jii Admin', 'admin');
  console.log('Created admin:', adminEmail);
}

const courseCount = db.prepare('SELECT COUNT(*) as c FROM courses').get().c;
if (courseCount === 0) {
  const courseId = uuid();
  db.prepare(`
    INSERT INTO courses (id, title, description, price, published)
    VALUES (?, ?, ?, ?, 1)
  `).run(
    courseId,
    'Class 10 Mathematics — Foundation',
    'Complete CBSE Class 10 Maths with video lessons, notes, and practice PDFs.',
    999
  );

  const modId = uuid();
  db.prepare('INSERT INTO modules (id, course_id, title, sort_order) VALUES (?, ?, ?, 0)').run(
    modId, courseId, 'Introduction & Algebra'
  );

  db.prepare(`
    INSERT INTO lessons (id, module_id, title, type, content, sort_order)
    VALUES (?, ?, ?, 'notes', ?, 0)
  `).run(uuid(), modId, 'Welcome & Course Overview', 'Welcome to Master Jii Academy LMS. Complete each lesson to track your progress.');

  console.log('Seeded sample published course');
}

console.log('Seed complete.');
