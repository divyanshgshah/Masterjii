import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Plus, Trash2, Upload } from 'lucide-react';
import { api } from '../../api/client';
import type { CourseDetail } from '../../types';

export default function AdminCourseEditorPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [moduleTitle, setModuleTitle] = useState('');
  const [lessonForm, setLessonForm] = useState<{ moduleId: string; title: string; type: string; content: string; file: File | null }>({
    moduleId: '', title: '', type: 'notes', content: '', file: null,
  });

  const load = () => {
    if (!courseId) return;
    api.admin.courseFull(courseId).then((r) => setCourse(r.course));
  };

  useEffect(() => { load(); }, [courseId]);

  const addModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId || !moduleTitle) return;
    await api.admin.createModule(courseId, { title: moduleTitle });
    setModuleTitle('');
    load();
  };

  const addLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lessonForm.moduleId || !lessonForm.title) return;
    const fd = new FormData();
    fd.append('title', lessonForm.title);
    fd.append('type', lessonForm.type);
    if (lessonForm.content) fd.append('content', lessonForm.content);
    if (lessonForm.file) fd.append('file', lessonForm.file);
    await api.admin.createLesson(lessonForm.moduleId, fd);
    setLessonForm({ moduleId: '', title: '', type: 'notes', content: '', file: null });
    load();
  };

  if (!course) return <p className="text-gray-500">Loading...</p>;

  return (
    <div>
      <h1 className="text-3xl font-display font-bold text-[#0A192F] mb-2">{course.title}</h1>
      <p className="text-gray-500 mb-8">Manage modules, videos, PDFs, and notes</p>

      <form onSubmit={addModule} className="flex gap-2 mb-8">
        <input value={moduleTitle} onChange={(e) => setModuleTitle(e.target.value)} placeholder="New module title" className="flex-1 border rounded-lg px-4 py-2" />
        <button type="submit" className="bg-[#007FFF] text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2"><Plus className="w-4 h-4" /> Add Module</button>
      </form>

      {course.modules?.map((mod) => (
        <div key={mod.id} className="bg-white rounded-2xl border mb-6 overflow-hidden shadow-sm">
          <div className="bg-[#0A192F] text-white px-6 py-3 flex justify-between items-center">
            <span className="font-bold">{mod.title}</span>
            <button onClick={() => api.admin.deleteModule(mod.id).then(load)} className="text-red-300 hover:text-white text-sm">Delete</button>
          </div>
          <ul className="divide-y">
            {mod.lessons.map((l) => (
              <li key={l.id} className="px-6 py-3 flex justify-between items-center text-sm">
                <span>{l.title} <span className="text-gray-400 uppercase text-xs ml-2">{l.type}</span></span>
                <button onClick={() => api.admin.deleteLesson(l.id).then(load)} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
              </li>
            ))}
          </ul>
          <form onSubmit={addLesson} className="p-4 bg-gray-50 border-t grid gap-2 sm:grid-cols-2">
            <input placeholder="Lesson title" value={lessonForm.moduleId === mod.id ? lessonForm.title : ''} onChange={(e) => setLessonForm({ ...lessonForm, moduleId: mod.id, title: e.target.value })} className="border rounded px-3 py-2 text-sm" />
            <select value={lessonForm.moduleId === mod.id ? lessonForm.type : 'notes'} onChange={(e) => setLessonForm({ ...lessonForm, moduleId: mod.id, type: e.target.value })} className="border rounded px-3 py-2 text-sm">
              <option value="video">Video</option>
              <option value="pdf">PDF</option>
              <option value="notes">Notes</option>
              <option value="resource">Resource</option>
            </select>
            <textarea placeholder="Notes content (for notes type)" value={lessonForm.moduleId === mod.id ? lessonForm.content : ''} onChange={(e) => setLessonForm({ ...lessonForm, moduleId: mod.id, content: e.target.value })} className="border rounded px-3 py-2 text-sm sm:col-span-2" rows={2} />
            <label className="flex items-center gap-2 text-sm text-gray-600 sm:col-span-2 cursor-pointer">
              <Upload className="w-4 h-4" />
              <input type="file" className="hidden" onChange={(e) => setLessonForm({ ...lessonForm, moduleId: mod.id, file: e.target.files?.[0] || null })} />
              {lessonForm.moduleId === mod.id && lessonForm.file ? lessonForm.file.name : 'Upload video / PDF / file'}
            </label>
            <button type="submit" disabled={lessonForm.moduleId !== mod.id || !lessonForm.title} className="bg-[#0A192F] text-white py-2 rounded text-sm font-bold sm:col-span-2 disabled:opacity-50">Add Lesson</button>
          </form>
        </div>
      ))}
    </div>
  );
}
