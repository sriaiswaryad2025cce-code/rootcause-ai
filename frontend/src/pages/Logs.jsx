
import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  FileText,
  AlertCircle,
  CheckCircle,
  LoaderCircle,
  RefreshCw,
  ChevronDown,
} from 'lucide-react';
import api, { errorMessage } from '../services/api.js';

export default function Logs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedLog, setSelectedLog] = useState('');
  const [entries, setEntries] = useState([]);
  const [loadingEntries, setLoadingEntries] = useState(false);
  const [levelFilter, setLevelFilter] = useState('all');

  const fetchLogs = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/logs');
      setLogs(response.data.logs || []);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchEntries = async (logId) => {
    try {
      setSelectedLog(logId);
      setLoadingEntries(true);
      setEntries([]);
      setError('');

      const response = await api.get(`/logs/${logId}/entries`);
      setEntries(response.data.entries || []);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoadingEntries(false);
    }
  };

  const filteredLogs = useMemo(() => {
    return logs.filter((log) =>
      (log.originalName || '')
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [logs, search]);

  const filteredEntries = useMemo(() => {
    if (levelFilter === 'all') return entries;

    return entries.filter(
      (entry) => entry.level === levelFilter
    );
  }, [entries, levelFilter]);

  const levelColors = {
    info: 'bg-blue-500/10 text-blue-400',
    warning: 'bg-yellow-500/10 text-yellow-400',
    error: 'bg-orange-500/10 text-orange-400',
    critical: 'bg-red-500/10 text-red-400',
    unknown: 'bg-slate-500/10 text-slate-400',
  };

  const getLogSummary = (log) => {
    const summary = log.summary || {};

    return {
      total: summary.totalLines ?? 0,
      errors: summary.error ?? 0,
      critical: summary.critical ?? 0,
    };
  };

  return (
    <div className="mx-auto max-w-7xl space-y-7">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Log Explorer
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Explore uploaded logs and inspect individual log entries.
          </p>
        </div>

        <button
          onClick={fetchLogs}
          disabled={loading}
          className="btn-ghost"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {/* Search */}
      <div className="card space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

          <input
            className="input pl-10"
            placeholder="Search uploaded log files..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {loading ? (
          <div className="flex items-center gap-2 py-8 text-slate-400">
            <LoaderCircle className="h-5 w-5 animate-spin" />
            Loading log files...
          </div>
        ) : error && !selectedLog ? (
          <p className="text-sm text-red-400">{error}</p>
        ) : filteredLogs.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-400">
            No log files found.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredLogs.map((log) => {
              const summary = getLogSummary(log);

              return (
                <button
                  key={log._id}
                  onClick={() => fetchEntries(log._id)}
                  className={`w-full rounded-lg border p-4 text-left transition ${
                    selectedLog === log._id
                      ? 'border-brand-500 bg-brand-500/10'
                      : 'border-navy-600 bg-navy-900/70 hover:border-brand-500'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-brand-400" />
                      <span className="font-medium text-white">
                        {log.originalName}
                      </span>
                    </div>

                    <span className="text-xs text-emerald-400">
                      {log.status}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-400">
                    <span>Total lines: {summary.total}</span>
                    <span>Errors: {summary.errors}</span>
                    <span>Critical: {summary.critical}</span>
                    <span>
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected Log Entries */}
      {selectedLog && (
        <div className="card space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold text-white">
              Log Entries
            </h2>

            <div className="relative">
              <select
                className="input min-w-40 appearance-none pr-9"
                value={levelFilter}
                onChange={(event) => setLevelFilter(event.target.value)}
              >
                <option value="all">All Levels</option>
                <option value="info">INFO</option>
                <option value="warning">WARNING</option>
                <option value="error">ERROR</option>
                <option value="critical">CRITICAL</option>
                <option value="unknown">UNKNOWN</option>
              </select>

              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          {loadingEntries ? (
            <div className="flex items-center gap-2 py-8 text-slate-400">
              <LoaderCircle className="h-5 w-5 animate-spin" />
              Loading log entries...
            </div>
          ) : entries.length === 0 ? (
            <p className="py-6 text-sm text-slate-400">
              No parsed entries found for this file.
            </p>
          ) : filteredEntries.length === 0 ? (
            <p className="py-6 text-sm text-slate-400">
              No entries match this severity filter.
            </p>
          ) : (
            <div className="space-y-3">
              {filteredEntries.map((entry) => (
                <div
                  key={entry._id}
                  className="rounded-lg border border-navy-600 bg-navy-900/70 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-slate-500">
                      Line {entry.lineNumber}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        levelColors[entry.level] ||
                        levelColors.unknown
                      }`}
                    >
                      {entry.level.toUpperCase()}
                    </span>
                  </div>

                  <p className="mt-3 break-words font-mono text-sm leading-6 text-slate-300">
                    {entry.message}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <CheckCircle size={14} className="text-emerald-400" />
            Showing {filteredEntries.length} of {entries.length} entries
          </div>
        </div>
      )}
    </div>
  );
}
