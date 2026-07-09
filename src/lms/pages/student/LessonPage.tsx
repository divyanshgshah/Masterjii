import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { api } from '../../api/client';
import type { Lesson } from '../../types';

export default function LessonPage() {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [courseTitle, setCourseTitle] = useState('');
  const [completed, setCompleted] = useState(false);
  const [marking, setMarking] = useState(false);

  useEffect(() => {
    if (!courseId) return;
    api.student.course(courseId).then((r) => {
      setCourseTitle(r.course.title);
      for (const mod of r.course.modules || []) {
        const found = mod.lessons.find((l: Lesson) => l.id === lessonId);
        if (found) {
          setLesson(found);
          setCompleted(!!found.completed);
          break;
        }
      }
    });
  }, [courseId, lessonId]);

  const markComplete = async () => {
    if (!lessonId) return;
    setMarking(true);
    try {
      await api.student.completeLesson(lessonId);
      setCompleted(true);
    } finally {
      setMarking(false);
    }
  };

  if (!lesson) return <p className="text-gray-500">Loading lesson...</p>;

  const fileUrl = lesson.file_url ? `${lesson.file_url}?token=${localStorage.getItem('lms_token')}` : null;

  return (
    <div>
      <Link to={`/lms/courses/${courseId}`} className="inline-flex items-center gap-2 text-[#007FFF] mb-6 hover:underline">
        <ArrowLeft className="w-4 h-4" /> Back to course
      </Link>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <p className="text-sm text-gray-400 uppercase">{courseTitle}</p>
          <h1 className="text-2xl font-display font-bold text-[#0A192F] mt-1">{lesson.title}</h1>
        </div>
        <div className="p-6">
          {lesson.type === 'video' && lesson.file_url && (
            <video controls className="w-full rounded-lg bg-black max-h-[480px]" src={fileUrl || undefined}>
              Your browser does not support video playback.
            </video>
          )}
          {lesson.type === 'pdf' && lesson.file_url && (
            <iframe title={lesson.title} src={fileUrl || ''} className="w-full h-[600px] rounded-lg border" />
          )}
          {(lesson.type === 'notes' || lesson.content) && (
            <div className="prose max-w-none text-gray-700 whitespace-pre-wrap">{lesson.content}</div>
          )}
          {lesson.type === 'resource' && lesson.file_url && (
            <a href={fileUrl || '#'} download className="inline-flex items-center gap-2 bg-[#007FFF] text-white px-6 py-3 rounded-lg font-bold">
              Download Resource
            </a>
          )}
        </div>
        <div className="p-6 bg-gray-50 border-t flex justify-between items-center">
          {completed ? (
            <span className="flex items-center gap-2 text-green-600 font-medium"><CheckCircle className="w-5 h-5" /> Completed</span>
          ) : (
            <button onClick={markComplete} disabled={marking} className="bg-[#0A192F] text-white px-6 py-2 rounded-lg font-bold hover:bg-[#007FFF] disabled:opacity-50">
              {marking ? 'Saving...' : 'Mark as Complete'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
