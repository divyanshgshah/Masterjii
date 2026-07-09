import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle, FileText, Play, Download } from 'lucide-react';
import { api } from '../../api/client';
import type { CourseDetail } from '../../types';

const typeIcons = {
  video: Play,
  pdf: FileText,
  notes: FileText,
  resource: Download,
};

export default function CoursePage() {
  const { courseId } = useParams<{ courseId: string }>();
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!courseId) return;
    api.student.course(courseId).then((r) => setCourse(r.course)).finally(() => setLoading(false));
  }, [courseId]);

  if (loading) return <p className="text-gray-500">Loading course...</p>;
  if (!course) return <p className="text-red-500">Course not found</p>;

  if (!course.enrolled) {
    return (
      <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
        <h2 className="text-2xl font-bold text-[#0A192F]">{course.title}</h2>
        <p className="text-gray-500 mt-4">{course.description}</p>
        <Link to={`/lms/checkout/${course.id}`} className="inline-block mt-6 bg-[#007FFF] text-white px-8 py-3 rounded-full font-bold">
          Enroll — ₹{course.price}
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-display font-bold text-[#0A192F] mb-2">{course.title}</h1>
      <p className="text-gray-500 mb-8">{course.description}</p>
      <div className="space-y-8">
        {course.modules?.map((mod) => (
          <div key={mod.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
            <div className="bg-[#0A192F] text-white px-6 py-4 font-display font-bold">{mod.title}</div>
            <ul className="divide-y divide-gray-100">
              {mod.lessons.map((lesson) => {
                const Icon = typeIcons[lesson.type] || FileText;
                return (
                  <li key={lesson.id}>
                    <Link
                      to={`/lms/courses/${courseId}/lessons/${lesson.id}`}
                      className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors"
                    >
                      <Icon className={`w-5 h-5 ${lesson.completed ? 'text-green-500' : 'text-[#007FFF]'}`} />
                      <span className="flex-1 font-medium text-[#0A192F]">{lesson.title}</span>
                      <span className="text-xs uppercase text-gray-400">{lesson.type}</span>
                      {lesson.completed && <CheckCircle className="w-5 h-5 text-green-500" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
