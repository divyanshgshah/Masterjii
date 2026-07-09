import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { LmsAuthShell, LmsInput, LmsButton } from '../../components/LmsAuthShell';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [resetUrl, setResetUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.auth.forgotPassword(email);
      setMessage(res.message);
      if (res.resetUrl) setResetUrl(res.resetUrl);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LmsAuthShell title="Forgot Password" subtitle="We'll send you a link to reset your password">
      {message ? (
        <div className="text-center">
          <p className="text-green-600 mb-4">{message}</p>
          {resetUrl && (
            <p className="text-xs text-gray-500 break-all mb-4">
              Dev reset link: <a href={resetUrl} className="text-[#007FFF]">{resetUrl}</a>
            </p>
          )}
          <Link to="/lms/login" className="text-[#007FFF] font-medium">Back to login</Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <LmsInput label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <LmsButton type="submit" disabled={loading}>{loading ? 'Sending...' : 'Send Reset Link'}</LmsButton>
        </form>
      )}
    </LmsAuthShell>
  );
}
