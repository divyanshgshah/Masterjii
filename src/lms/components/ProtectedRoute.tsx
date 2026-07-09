import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ role }: { role?: 'student' | 'admin' }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0A192F]">
        <div className="text-[#007FFF] font-display text-xl animate-pulse">Loading...</div>
      </div>
    );
  }

  if (!user) return <Navigate to="/lms/login" replace />;

  if (role === 'admin' && user.role !== 'admin') {
    return <Navigate to="/lms/dashboard" replace />;
  }

  if (role === 'student' && user.role === 'admin') {
    return <Navigate to="/lms/admin" replace />;
  }

  return <Outlet />;
}
