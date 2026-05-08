import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';

interface SiteJourneyFormProps {
  className?: string;
  formType?: string;
  successMessage?: string;
  children: ReactNode;
  onSuccess?: () => void;
}

declare global {
  interface Window {
    __FORM_API_URL__?: string;
    __SITE_ID__?: string;
  }
}

export default function SiteJourneyForm({
  className,
  formType,
  successMessage = 'Thank you! Your submission has been received.',
  children,
  onSuccess,
}: SiteJourneyFormProps) {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const action = form.getAttribute('action');
    if (action && action.startsWith('http')) {
      form.submit();
      return;
    }

    setStatus('submitting');
    setErrorMsg('');

    const formData = new FormData(form);
    const payload: Record<string, string> = {};
    formData.forEach((value, key) => {
      payload[key] = String(value);
    });

    try {
      const apiUrl = window.__FORM_API_URL__;
      const siteId = window.__SITE_ID__;
      if (!apiUrl || !siteId) throw new Error('Form service not configured');

      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ siteId, formType: formType || undefined, payload }),
      });

      if (!res.ok) throw new Error('Submission failed');

      setStatus('success');
      form.reset();
      onSuccess?.();
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong');
    }
  };

  if (status === 'success') {
    return (
      <div className={className}>
        <div className="rounded-lg bg-green-50 border border-green-200 p-6 text-center">
          <p className="text-green-800 font-medium">{successMessage}</p>
          <button
            type="button"
            className="mt-3 text-sm text-green-600 underline hover:text-green-800"
            onClick={() => setStatus('idle')}
          >
            Submit another response
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={className}>
      {children}
      {status === 'error' && (
        <p className="text-red-600 text-sm mt-2">{errorMsg}</p>
      )}
      {status === 'submitting' && (
        <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
          Submitting...
        </div>
      )}
    </form>
  );
}
