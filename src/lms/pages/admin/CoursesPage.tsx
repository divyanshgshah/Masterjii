import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { api } from '../../api/client';
import type { Course } from '../../types';

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', price: 0, published: false });

  const load = () => api.admin.courses().then((r) => setCourses(r.courses));

  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.admin.createCourse(form);
    setForm({ title: '', description: '', price: 0, published: false });
    setShowForm(false);
    load();
  };

  const togglePublish = async (c: Course) => {
    await api.admin.patchCourse(c.id, { published: !c.published });
    load();
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete course "${title}"?`)) return;
    await api.admin.deleteCourse(id);
    load();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-display font-bold text-[#0A192F]">Courses</h1>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-[#007FFF] text-white px-4 py-2 rounded-lg font-bold">
          <Plus className="w-4 h-4" /> New Course
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white rounded-2xl border p-6 mb-6 shadow-sm space-y-4">
          <input placeholder="Course title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full border rounded-lg px-4 py-2" required />
          <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full border rounded-lg px-4 py-2" rows={3} />
          <input type="number" placeholder="Price (INR)" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="w-full border rounded-lg px-4 py-2" />
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />
            Publish immediately
          </label>
          <button type="submit" className="bg-[#0A192F] text-white px-6 py-2 rounded-lg font-bold">Create Course</button>
        </form>
      )}

      <div className="space-y-4">
        {courses.map((c) => (
          <div key={c.id} className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
            <div>
              <h3 className="font-bold text-[#0A192F]">{c.title}</h3>
              <p className="text-sm text-gray-500 mt-1">₹{c.price} · {c.published ? 'Published' : 'Draft'}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => togglePublish(c)} className="px-3 py-1 text-sm border rounded-lg hover:bg-gray-50">
                {c.published ? 'Unpublish' : 'Publish'}
              </button>
              <Link to={`/lms/admin/courses/${c.id}`} className="flex items-center gap-1 px-3 py-1 text-sm bg-[#007FFF] text-white rounded-lg">
                <Pencil className="w-3 h-3" /> Manage Content
              </Link>
              <button onClick={() => handleDelete(c.id, c.title)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
