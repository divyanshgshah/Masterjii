import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowRight } from 'lucide-react';
import { api } from '../../api/client';
import type { Course } from '../../types';

export default function StudentDashboardPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.student.myCourses().then((r) => setCourses(r.courses)).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-gray-500">Loading your courses...</p>;

  return (
    <div>
      <h1 className="text-3xl font-display font-bold text-[#0A192F] mb-2">My Courses</h1>
      <p className="text-gray-500 mb-8">Continue learning where you left off</p>

      {courses.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-sm">
          <BookOpen className="w-12 h-12 text-[#007FFF] mx-auto mb-4" />
          <h2 className="text-xl font-bold text-[#0A192F] mb-2">No courses yet</h2>
          <p className="text-gray-500 mb-6">Browse our catalog and enroll to start learning.</p>
          <Link to="/lms/catalog" className="inline-flex items-center gap-2 bg-[#007FFF] text-white px-6 py-3 rounded-full font-bold hover:bg-[#005bb5]">
            Browse Courses <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {courses.map((c) => (
            <Link key={c.id} to={`/lms/courses/${c.id}`} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all group">
              <h3 className="text-lg font-bold text-[#0A192F] group-hover:text-[#007FFF]">{c.title}</h3>
              <p className="text-gray-500 text-sm mt-2 line-clamp-2">{c.description}</p>
              <div className="mt-4">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Progress</span>
                  <span>{c.progress ?? 0}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-[#007FFF] rounded-full" style={{ width: `${c.progress ?? 0}%` }} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
