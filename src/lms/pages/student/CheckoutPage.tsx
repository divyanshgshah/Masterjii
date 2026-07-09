import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../../api/client';
import { initiatePayment } from '../../utils/payments';
import type { Course } from '../../types';

export default function CheckoutPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!courseId) return;
    api.student.catalog().then((r) => {
      const found = r.courses.find((c) => c.id === courseId);
      if (found) setCourse(found);
    });
  }, [courseId]);

  const handlePurchase = async () => {
    if (!courseId) return;
    setLoading(true);
    setError('');
    try {
      const order = await api.payments.createOrder(courseId);

      if (order.free) {
        navigate(`/lms/courses/${courseId}`);
        return;
      }

      await initiatePayment(order, async (payload) => {
        await api.payments.verify(payload);
        navigate(`/lms/courses/${courseId}`);
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  if (!course) return <p className="text-gray-500">Loading...</p>;

  return (
    <div className="max-w-lg mx-auto">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-lg p-8">
        <h1 className="text-2xl font-display font-bold text-[#0A192F] mb-2">Complete Purchase</h1>
        <p className="text-gray-500 mb-6">You are enrolling in:</p>
        <div className="bg-gray-50 rounded-xl p-4 mb-6">
          <h2 className="font-bold text-[#0A192F]">{course.title}</h2>
          <p className="text-sm text-gray-500 mt-2">{course.description}</p>
        </div>
        <div className="flex justify-between items-center mb-6">
          <span className="text-gray-500">Total</span>
          <span className="text-3xl font-bold text-[#007FFF]">{course.price === 0 ? 'Free' : `₹${course.price}`}</span>
        </div>
        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
        <button
          onClick={handlePurchase}
          disabled={loading}
          className="w-full bg-[#007FFF] hover:bg-[#005bb5] text-white py-4 rounded-xl font-bold disabled:opacity-50"
        >
          {loading ? 'Processing...' : course.price === 0 ? 'Enroll Free' : 'Pay & Enroll'}
        </button>
        {!import.meta.env.PROD && (
          <p className="text-xs text-gray-400 mt-4 text-center">Dev mode: mock payment when Razorpay keys are not set</p>
        )}
      </div>
    </div>
  );
}
