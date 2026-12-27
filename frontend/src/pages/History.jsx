
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Search,
  AlertCircle,
  CheckCircle,
  LoaderCircle,
  FileText,
} from 'lucide-react';
import api, { errorMessage } from '../services/api.js';

export default function History() {
  const [investigations, setInvestigations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get('/analysis/history');
        setInvestigations(response.data.investigations || []);
      } catch (err) {
        setError(errorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const filteredInvestigations = investigations.filter((item) => {
    const filename = item.logFileId?.originalName || '';
    const summary = item.summary || '';

    return `${filename} ${summary}`
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  const severityStyle = {
    LOW: 'bg-emerald-500/10 text-emerald-400',
    MEDIUM: 'bg-yellow-500/10 text-yellow-400',
    HIGH: 'bg-orange-500/10 text-orange-400',
    CRITICAL: 'bg-red-500/10 text-red-400',
  };

  return (
    <div className="mx-auto max-w-6xl space-y-7">

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">
          Investigation History
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          View and track your previous AI-powered investigations.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-3">

        <div className="card">
          <p className="text-sm text-slate-400">
            Total Investigations
          </p>
          <p className="mt-2 text-2xl font-bold text-white">
            {investigations.length}
          </p>
        </div>

        <div className="card">
          <p className="text-sm text-slate-400">
            Completed
          </p>
          <p className="mt-2 text-2xl font-bold text-emerald-400">
            {investigations.filter(
              (item) => item.status === 'completed'
            ).length}
          </p>
        </div>

        <div className="card">
          <p className="text-sm text-slate-400">
            Failed
          </p>
          <p className="mt-2 text-2xl font-bold text-red-400">
            {investigations.filter(
              (item) => item.status === 'failed'
            ).length}
          </p>
        </div>

      </div>

      {/* Investigation List */}
      <div className="card space-y-4">

        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-brand-400" />
          <h2 className="font-semibold text-white">
            Previous Investigations
          </h2>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

          <input
            className="input pl-10"
            placeholder="Search by filename or summary..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex items-center gap-2 py-8 text-sm text-slate-400">
            <LoaderCircle className="h-5 w-5 animate-spin" />
            Loading investigation history...
          </div>

        ) : error ? (

          /* Error */
          <div className="flex items-center gap-2 rounded-lg bg-red-500/10 p-4 text-sm text-red-300">
            <AlertCircle size={18} />
            {error}
          </div>

        ) : filteredInvestigations.length === 0 ? (

          /* Empty State */
          <div className="py-10 text-center">
            <FileText className="mx-auto h-10 w-10 text-slate-500" />

            <p className="mt-3 text-sm text-slate-300">
              No investigations found.
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Complete an AI investigation to see it here.
            </p>
          </div>

        ) : (

          /* History Cards */
          <div className="space-y-3">

            {filteredInvestigations.map((item) => (

              <Link
                to={`/investigate/${item._id}`}
                key={item._id}
                className="block rounded-lg border border-navy-600 bg-navy-900/70 p-4 transition hover:border-brand-500 hover:bg-navy-800"
              >

                {/* Filename and Severity */}
                <div className="flex flex-wrap items-center justify-between gap-3">

                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-brand-400" />

                    <span className="font-medium text-white">
                      {item.logFileId?.originalName || 'Unknown log file'}
                    </span>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      severityStyle[item.severity] ||
                      'bg-slate-500/10 text-slate-400'
                    }`}
                  >
                    {item.severity || 'PENDING'}
                  </span>

                </div>

                {/* Summary */}
                <p className="mt-3 text-sm text-slate-300">
                  {item.summary || 'No summary available'}
                </p>

                {/* Date and Status */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">

                  <span>
                    {new Date(item.createdAt).toLocaleString()}
                  </span>

                  <span className="flex items-center gap-1">

                    {item.status === 'completed' ? (
                      <CheckCircle className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-yellow-400" />
                    )}

                    {item.status}

                  </span>

                </div>

                <p className="mt-3 text-xs text-brand-400">
                  View investigation details →
                </p>

              </Link>

            ))}

          </div>
        )}

      </div>
    </div>
  );
}
