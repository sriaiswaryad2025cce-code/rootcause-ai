import { Link } from 'react-router-dom';
import { ScanSearch } from 'lucide-react';

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2 text-lg font-semibold">
          <span className="rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 p-1.5">
            <ScanSearch className="h-5 w-5 text-white" />
          </span>
          RootCause AI
        </Link>
        <div className="card">
          <h1 className="text-xl font-semibold">{title}</h1>
          <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
        <p className="mt-5 text-center text-sm text-slate-400">{footer}</p>
      </div>
    </div>
  );
}
