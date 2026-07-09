import { useEffect, useState } from 'react';
import { Users, BookOpen, GraduationCap, IndianRupee } from 'lucide-react';
import { api } from '../../api/client';
import type { AdminStats } from '../../types';

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);

  useEffect(() => {
    api.admin.stats().then(setStats);
  }, []);

  const cards = stats
    ? [
        { label: 'Students', value: stats.students, icon: Users, color: 'bg-blue-500' },
        { label: 'Courses', value: stats.courses, icon: BookOpen, color: 'bg-[#007FFF]' },
        { label: 'Enrollments', value: stats.enrollments, icon: GraduationCap, color: 'bg-green-500' },
        { label: 'Revenue (₹)', value: stats.revenue, icon: IndianRupee, color: 'bg-[#0A192F]' },
      ]
    : [];

  return (
    <div>
      <h1 className="text-3xl font-display font-bold text-[#0A192F] mb-8">Admin Overview</h1>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <div className={`${color} w-10 h-10 rounded-lg flex items-center justify-center mb-4`}>
              <Icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-gray-500 text-sm">{label}</p>
            <p className="text-3xl font-bold text-[#0A192F] mt-1">{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
