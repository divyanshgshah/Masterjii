import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LmsAuthShell, LmsInput, LmsButton } from '../../components/LmsAuthShell';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate(user.role === 'admin' ? '/lms/admin' : '/lms/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LmsAuthShell title="Student Login" subtitle="Access your courses and learning materials">
      <form onSubmit={handleSubmit}>
        {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg">{error}</div>}
        <LmsInput label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <LmsInput label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <div className="text-right mb-4">
          <Link to="/lms/forgot-password" className="text-sm text-[#007FFF] hover:underline">Forgot password?</Link>
        </div>
        <LmsButton type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign In'}</LmsButton>
      </form>
      <p className="text-center text-sm text-gray-500 mt-6">
        New student? <Link to="/lms/register" className="text-[#007FFF] font-medium">Create account</Link>
      </p>
    </LmsAuthShell>
  );
}
