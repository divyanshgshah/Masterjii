import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, LayoutDashboard, LogOut, Menu, X, Shield, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const studentLinks = [
  { to: '/lms/dashboard', label: 'My Courses', icon: LayoutDashboard },
  { to: '/lms/catalog', label: 'Browse Courses', icon: ShoppingBag },
];

const adminLinks = [
  { to: '/lms/admin', label: 'Overview', icon: LayoutDashboard },
  { to: '/lms/admin/students', label: 'Students', icon: BookOpen },
  { to: '/lms/admin/courses', label: 'Courses', icon: BookOpen },
  { to: '/lms/admin/payments', label: 'Payments', icon: Shield },
];

export default function LmsLayout({ variant }: { variant: 'student' | 'admin' }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const links = variant === 'admin' ? adminLinks : studentLinks;

  const handleLogout = () => {
    logout();
    navigate('/lms/login');
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex">
      <aside className="hidden lg:flex w-64 bg-[#0A192F] text-white flex-col fixed inset-y-0 left-0 z-40">
        <div className="p-6 border-b border-white/10">
          <Link to="/" className="block">
            <span className="font-display text-xl font-bold tracking-wider">MASTER JII</span>
            <span className="block text-xs text-[#007FFF] mt-1 uppercase tracking-widest">Learning Portal</span>
          </Link>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                location.pathname === to || location.pathname.startsWith(to + '/')
                  ? 'bg-[#007FFF] text-white'
                  : 'text-gray-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10">
          <p className="text-sm text-gray-400 truncate mb-2">{user?.name}</p>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-gray-300 hover:text-white w-full px-2 py-2"
          >
            <LogOut className="w-4 h-4" /> Sign out
          </button>
          <Link to="/" className="block text-xs text-[#007FFF] mt-3 hover:underline">
            ← Back to website
          </Link>
        </div>
      </aside>

      <div className="flex-1 lg:ml-64">
        <header className="lg:hidden bg-[#0A192F] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-50">
          <span className="font-display font-bold">MASTER JII LMS</span>
          <button onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </header>
        {open && (
          <div className="lg:hidden fixed inset-0 z-40 bg-[#0A192F] pt-16 px-4">
            {links.map(({ to, label }) => (
              <Link key={to} to={to} onClick={() => setOpen(false)} className="block py-3 text-white border-b border-white/10">
                {label}
              </Link>
            ))}
            <button onClick={handleLogout} className="mt-4 text-gray-300">Sign out</button>
          </div>
        )}
        <main className="p-4 sm:p-8 max-w-6xl mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
