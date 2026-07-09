import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import type { Course } from '../../types';

export default function CatalogPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.student.catalog().then((r) => setCourses(r.courses)).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-display font-bold text-[#0A192F] mb-2">Course Catalog</h1>
      <p className="text-gray-500 mb-8">Explore and purchase courses</p>
      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-lg transition-shadow">
              {c.image_url && <img src={c.image_url} alt="" className="w-full h-40 object-cover" />}
              <div className="p-6">
                <h3 className="font-bold text-[#0A192F] text-lg">{c.title}</h3>
                <p className="text-gray-500 text-sm mt-2 line-clamp-3">{c.description}</p>
                <div className="flex items-center justify-between mt-4">
                  <span className="text-xl font-bold text-[#007FFF]">
                    {c.price === 0 ? 'Free' : `₹${c.price}`}
                  </span>
                  <Link to={`/lms/checkout/${c.id}`} className="bg-[#007FFF] text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-[#005bb5]">
                    Buy Now
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
