import { Router } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { uploadsDir } from '../db.js';
import { verifyToken } from '../middleware/auth.js';
import { db } from '../db.js';
import { isEnrolled } from '../utils/helpers.js';

const router = Router();

router.get('/{*filePath}', (req, res) => {
  const relativePath = req.params.filePath;
  if (!relativePath || relativePath.includes('..')) {
    return res.status(400).json({ error: 'Invalid path' });
  }

  let user = null;
  const header = req.headers.authorization;
  const queryToken = req.query.token;
  try {
    if (header?.startsWith('Bearer ')) {
      user = verifyToken(header.slice(7));
    } else if (typeof queryToken === 'string') {
      user = verifyToken(queryToken);
    }
  } catch {
    return res.status(401).json({ error: 'Authentication required' });
  }
  if (!user) return res.status(401).json({ error: 'Authentication required' });
  req.user = user;

  const lesson = db.prepare('SELECT l.*, m.course_id FROM lessons l JOIN modules m ON m.id = l.module_id WHERE l.file_path = ?').get(relativePath);
  if (!lesson) return res.status(404).json({ error: 'File not found' });

  if (req.user.role !== 'admin' && !isEnrolled(req.user.id, lesson.course_id)) {
    return res.status(403).json({ error: 'Access denied' });
  }

  const fullPath = path.join(uploadsDir, relativePath);
  if (!fs.existsSync(fullPath)) return res.status(404).json({ error: 'File not found' });

  res.sendFile(path.resolve(fullPath));
});

export default router;
