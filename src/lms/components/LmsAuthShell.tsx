import { Link } from 'react-router-dom';

export function LmsAuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0A192F] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block">
            <span className="font-display text-3xl font-bold text-white tracking-wider">MASTER JII</span>
          </Link>
          <p className="text-[#007FFF] text-sm uppercase tracking-widest mt-2">Excel with Excellence</p>
        </div>
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h1 className="text-2xl font-display font-bold text-[#0A192F] mb-1">{title}</h1>
          <p className="text-gray-500 text-sm mb-6">{subtitle}</p>
          {children}
        </div>
        <p className="text-center text-gray-400 text-sm mt-6">
          <Link to="/" className="hover:text-[#007FFF]">← Return to main website</Link>
        </p>
      </div>
    </div>
  );
}

export function LmsInput(props: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const { label, className, ...rest } = props;
  return (
    <label className="block mb-4">
      <span className="text-sm font-medium text-[#0A192F]">{label}</span>
      <input
        className={`mt-1 w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#007FFF] focus:border-transparent outline-none ${className || ''}`}
        {...rest}
      />
    </label>
  );
}

export function LmsButton({ children, variant = 'primary', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' }) {
  const base = 'w-full py-3 rounded-lg font-bold transition-all disabled:opacity-50';
  const styles = variant === 'primary'
    ? 'bg-[#007FFF] hover:bg-[#005bb5] text-white'
    : 'bg-gray-100 hover:bg-gray-200 text-[#0A192F]';
  return (
    <button className={`${base} ${styles}`} {...props}>{children}</button>
  );
}
