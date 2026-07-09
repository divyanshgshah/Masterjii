import { Router } from 'express';
import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { v4 as uuid } from 'uuid';
import { db } from '../db.js';
import { authRequired, studentRequired } from '../middleware/auth.js';
import { isEnrolled } from '../utils/helpers.js';

const router = Router();

const hasRazorpay = !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
const razorpay = hasRazorpay
  ? new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    })
  : null;

router.use(authRequired, studentRequired);

router.post('/create-order', async (req, res) => {
  const { courseId } = req.body;
  if (!courseId) return res.status(400).json({ error: 'courseId is required' });

  const course = db.prepare('SELECT * FROM courses WHERE id = ? AND published = 1').get(courseId);
  if (!course) return res.status(404).json({ error: 'Course not found' });

  if (isEnrolled(req.user.id, courseId)) {
    return res.status(400).json({ error: 'Already enrolled in this course' });
  }

  if (course.price <= 0) {
    const enrollmentId = uuid();
    db.prepare('INSERT INTO enrollments (id, user_id, course_id) VALUES (?, ?, ?)').run(
      enrollmentId, req.user.id, courseId
    );
    return res.json({ free: true, enrolled: true });
  }

  const orderId = uuid();
  const amountPaise = course.price * 100;

  if (!razorpay) {
    db.prepare(`
      INSERT INTO orders (id, user_id, course_id, amount, status, razorpay_order_id)
      VALUES (?, ?, ?, ?, 'pending', ?)
    `).run(orderId, req.user.id, courseId, course.price, `mock_${orderId}`);

    return res.json({
      mock: true,
      orderId,
      amount: course.price,
      currency: 'INR',
      courseTitle: course.title,
      message: 'Razorpay not configured — use verify with mock flag in development',
    });
  }

  try {
    const rzOrder = await razorpay.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: orderId.slice(0, 36),
      notes: { courseId, userId: req.user.id },
    });

    db.prepare(`
      INSERT INTO orders (id, user_id, course_id, amount, status, razorpay_order_id)
      VALUES (?, ?, ?, ?, 'pending', ?)
    `).run(orderId, req.user.id, courseId, course.price, rzOrder.id);

    res.json({
      orderId,
      razorpayOrderId: rzOrder.id,
      amount: course.price,
      currency: 'INR',
      keyId: process.env.RAZORPAY_KEY_ID,
      courseTitle: course.title,
    });
  } catch (err) {
    console.error('Razorpay order error:', err);
    res.status(500).json({ error: 'Failed to create payment order' });
  }
});

router.post('/verify', (req, res) => {
  const {
    orderId,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    mock,
  } = req.body;

  const order = db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(
    orderId, req.user.id
  );
  if (!order) return res.status(404).json({ error: 'Order not found' });
  if (order.status === 'paid') {
    return res.json({ success: true, alreadyPaid: true });
  }

  if (mock || order.razorpay_order_id?.startsWith('mock_')) {
    if (process.env.NODE_ENV === 'production' && !hasRazorpay) {
      return res.status(400).json({ error: 'Mock payments disabled in production' });
    }
    finalizePayment(order);
    return res.json({ success: true, mock: true });
  }

  const body = `${razorpay_order_id}|${razorpay_payment_id}`;
  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest('hex');

  if (expected !== razorpay_signature) {
    db.prepare("UPDATE orders SET status = 'failed' WHERE id = ?").run(orderId);
    return res.status(400).json({ error: 'Payment verification failed' });
  }

  db.prepare(`
    UPDATE orders SET status = 'paid', razorpay_payment_id = ?, razorpay_signature = ?, paid_at = unixepoch()
    WHERE id = ?
  `).run(razorpay_payment_id, razorpay_signature, orderId);

  enrollUser(order.user_id, order.course_id);
  res.json({ success: true });
});

function finalizePayment(order) {
  db.prepare("UPDATE orders SET status = 'paid', paid_at = unixepoch() WHERE id = ?").run(order.id);
  enrollUser(order.user_id, order.course_id);
}

function enrollUser(userId, courseId) {
  const exists = db.prepare(
    'SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?'
  ).get(userId, courseId);
  if (!exists) {
    db.prepare('INSERT INTO enrollments (id, user_id, course_id) VALUES (?, ?, ?)').run(
      uuid(), userId, courseId
    );
  }
}

export default router;
