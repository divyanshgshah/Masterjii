import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import type { Payment } from '../../types';

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [enrollments, setEnrollments] = useState<Array<Record<string, unknown>>>([]);
  const [tab, setTab] = useState<'payments' | 'enrollments'>('payments');

  useEffect(() => {
    api.admin.payments().then((r) => setPayments(r.payments));
    api.admin.enrollments().then((r) => setEnrollments(r.enrollments));
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-display font-bold text-[#0A192F] mb-6">Payments & Enrollments</h1>
      <div className="flex gap-2 mb-6">
        <button onClick={() => setTab('payments')} className={`px-4 py-2 rounded-lg font-medium ${tab === 'payments' ? 'bg-[#007FFF] text-white' : 'bg-gray-100'}`}>Transactions</button>
        <button onClick={() => setTab('enrollments')} className={`px-4 py-2 rounded-lg font-medium ${tab === 'enrollments' ? 'bg-[#007FFF] text-white' : 'bg-gray-100'}`}>Enrollments</button>
      </div>

      {tab === 'payments' ? (
        <div className="bg-white rounded-2xl border overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Course</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3">{(p as Payment & { student_name?: string }).student_name || '—'}</td>
                  <td className="px-4 py-3">{p.course_title}</td>
                  <td className="px-4 py-3">₹{p.amount}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-xs ${p.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{p.status}</span></td>
                  <td className="px-4 py-3 text-gray-400">{new Date(p.created_at * 1000).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Course</th>
                <th className="px-4 py-3">Enrolled</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {enrollments.map((e) => (
                <tr key={e.id as string}>
                  <td className="px-4 py-3">{e.student_name as string}</td>
                  <td className="px-4 py-3">{e.course_title as string}</td>
                  <td className="px-4 py-3 text-gray-400">{new Date((e.enrolled_at as number) * 1000).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
