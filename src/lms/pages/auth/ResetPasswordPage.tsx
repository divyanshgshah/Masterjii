import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import { LmsAuthShell, LmsInput, LmsButton } from '../../components/LmsAuthShell';

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await api.auth.resetPassword(token, password);
      navigate('/lms/login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <LmsAuthShell title="Invalid Link" subtitle="This reset link is invalid or expired">
        <Link to="/lms/forgot-password" className="text-[#007FFF] font-medium">Request a new link</Link>
      </LmsAuthShell>
    );
  }

  return (
    <LmsAuthShell title="Reset Password" subtitle="Enter your new password">
      <form onSubmit={handleSubmit}>
        {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg">{error}</div>}
        <LmsInput label="New Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
        <LmsInput label="Confirm Password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
        <LmsButton type="submit" disabled={loading}>{loading ? 'Updating...' : 'Update Password'}</LmsButton>
      </form>
    </LmsAuthShell>
  );
}
