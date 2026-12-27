
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Upload,
  FileText,
  Brain,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import api, { errorMessage } from '../services/api.js';

export default function Dashboard() {
  const [logs, setLogs] = useState([]);
  const [investigations, setInvestigations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError('');

        const [logsResponse, historyResponse] = await Promise.all([
          api.get('/logs'),
          api.get('/analysis/history'),
        ]);

        setLogs(logsResponse.data.logs || []);
        setInvestigations(historyResponse.data.investigations || []);
      } catch (err) {
        setError(errorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const completed = investigations.filter(
    (item) => item.status === 'completed'
  ).length;

  const failed = logs.filter(
    (item) => item.status === 'failed'
  ).length;

  const stats = [
    {
      label: 'Uploaded Log Files',
      value: logs.length,
      icon: Upload,
    },
    {
      label: 'Total Investigations',
      value: investigations.length,
      icon: Brain,
    },
    {
      label: 'Completed Analyses',
      value: completed,
      icon: FileText,
    },
    {
      label: 'Failed Uploads',
      value: failed,
      icon: AlertTriangle,
    },
  ];

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Monitor your logs and AI-powered investigations.
        </p>
      </div>

      {error && (
        <div className="card border-red-500/40 text-red-300">
          {error}
          <button
            onClick={() => window.location.reload()}
            className="btn-ghost ml-3"
          >
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div className="card" key={label}>
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">{label}</p>
              <Icon className="h-5 w-5 text-brand-400" />
            </div>
            <p className="mt-4 text-3xl font-bold text-white">
              {value}
            </p>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-white">
              Recent Log Uploads
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Your recently uploaded log files.
            </p>
          </div>
          <Link to="/upload" className="btn-primary">
            <Upload size={16} /> Upload Logs
          </Link>
        </div>

        <div className="mt-5 space-y-3">
          {logs.length === 0 ? (
            <p className="text-sm text-slate-500">
              No log files uploaded yet.
            </p>
          ) : (
            logs.slice(0, 5).map((log) => (
              <div
                key={log._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-navy-900/70 p-3"
              >
                <div>
                  <p className="text-sm font-medium text-slate-200">
                    {log.originalName}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {new Date(log.createdAt).toLocaleString()}
                  </p>
                </div>
                <span className="rounded-full bg-brand-500/10 px-3 py-1 text-xs text-brand-300">
                  {log.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-white">
              Recent AI Investigations
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Your latest root-cause analysis reports.
            </p>
          </div>
          <Link
            to="/history"
            className="text-sm text-brand-400 hover:text-brand-300"
          >
            View all
          </Link>
        </div>

        <div className="mt-5 space-y-3">
          {investigations.length === 0 ? (
            <p className="text-sm text-slate-500">
              No investigations available yet.
            </p>
          ) : (
            investigations.slice(0, 5).map((item) => (
              <Link
                key={item._id}
                to={`/investigate/${item._id}`}
                className="block rounded-lg bg-navy-900/70 p-3 transition hover:bg-navy-700"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-slate-200">
                      {item.summary || 'Investigation'}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span className="text-xs text-brand-300">
                    {item.severity || item.status}
                  </span>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
