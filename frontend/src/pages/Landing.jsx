import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, GitBranch, Sparkles } from 'lucide-react';
import api from '../services/api.js';

export default function Landing() {
  const [health, setHealth] = useState({ state: 'loading' });

  useEffect(() => {
    api
      .get('/health')
      .then((res) => setHealth({ state: 'ok', db: res.data.db }))
      .catch(() => setHealth({ state: 'down' }));
  }, []);

  const features = [
    { icon: Activity, title: 'Log analysis', text: 'Parse, normalize and detect anomalies across thousands of entries.' },
    { icon: GitBranch, title: 'Failure chains', text: 'Connect related errors across services and requests.' },
    { icon: Sparkles, title: 'AI root cause', text: 'Evidence-backed explanations and fix recommendations.' },
  ];

  const badge = {
    loading: 'text-slate-400',
    ok: 'text-sev-ok',
    down: 'text-sev-critical',
  }[health.state];

  return (
    <main className="mx-auto flex min-h-full max-w-5xl flex-col justify-center px-6 py-16">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
        Find the <span className="bg-gradient-to-r from-brand-400 to-accent-400 bg-clip-text text-transparent">root cause</span>,
        not just the error.
      </h1>
      <p className="mt-4 max-w-2xl text-slate-400">
        RootCause AI investigates application logs, connects related failures and explains what most likely broke.
      </p>

      <div className="mt-8 flex gap-3">
        <Link to="/register" className="btn-primary">Get started</Link>
        <Link to="/login" className="btn-ghost">Log in</Link>
      </div>

      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        {features.map(({ icon: Icon, title, text }) => (
          <div key={title} className="card">
            <Icon className="h-5 w-5 text-brand-400" />
            <h3 className="mt-3 font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-slate-400">{text}</p>
          </div>
        ))}
      </div>

      <p className={`mt-10 font-mono text-xs ${badge}`} data-testid="api-status">
        API: {health.state === 'ok' ? `online (db ${health.db})` : health.state === 'down' ? 'unreachable' : 'checking…'}
      </p>
    </main>
  );
}
