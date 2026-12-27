
import { useEffect, useState } from 'react';
import {
  Brain,
  Search,
  AlertCircle,
  CheckCircle,
  LoaderCircle,
} from 'lucide-react';
import api, { errorMessage } from '../services/api.js';

export default function Investigation() {
  const [logs, setLogs] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await api.get('/logs');
        const uploadedLogs = response.data.logs || [];

        setLogs(uploadedLogs);

        const availableLog = uploadedLogs.find(
          (log) => log.status === 'completed'
        );

        if (availableLog) {
          setSelectedId(availableLog._id);
        }
      } catch (err) {
        setError(errorMessage(err));
      } finally {
        setLoadingLogs(false);
      }
    };

    fetchLogs();
  }, []);

  const handleAnalyze = async () => {
    if (!selectedId) {
      setError('Please select an uploaded log file.');
      return;
    }

    try {
      setAnalyzing(true);
      setError('');
      setResult(null);

      const response = await api.post(
        `/analysis/${selectedId}/analyze`
      );

      setResult(response.data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setAnalyzing(false);
    }
  };

  const investigation = result?.investigation;

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">
          AI Investigation
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Discover the possible root cause behind your application failures.
        </p>
      </div>

      <div className="card space-y-5">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-brand-500/15 p-3">
            <Brain className="h-6 w-6 text-brand-400" />
          </div>
          <div>
            <h2 className="font-semibold text-white">
              Start an Investigation
            </h2>
            <p className="text-xs text-slate-400">
              Select a previously uploaded log file.
            </p>
          </div>
        </div>

        {loadingLogs ? (
          <p className="text-sm text-slate-400">
            Loading uploaded logs...
          </p>
        ) : logs.filter((log) => log.status === 'completed').length === 0 ? (
          <p className="text-sm text-slate-400">
            No processed log files found. Upload a log file first.
          </p>
        ) : (
          <>
            <label className="block text-sm text-slate-300">
              Select Log File
            </label>

            <select
              className="input"
              value={selectedId}
              onChange={(event) => {
                setSelectedId(event.target.value);
                setResult(null);
                setError('');
              }}
              disabled={analyzing}
            >
              {logs
                .filter((log) => log.status === 'completed')
                .map((log) => (
                  <option key={log._id} value={log._id}>
                    {log.originalName}
                  </option>
                ))}
            </select>

            <button
              onClick={handleAnalyze}
              disabled={!selectedId || analyzing}
              className="btn-primary w-full"
            >
              {analyzing ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Analyzing with Groq AI...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Investigate Root Cause
                </>
              )}
            </button>
          </>
        )}

        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            <AlertCircle size={18} />
            {error}
          </div>
        )}
      </div>

      {investigation && (
        <div className="space-y-5">
          <div className="card">
            <div className="flex items-center gap-2 text-emerald-400">
              <CheckCircle size={20} />
              <h2 className="font-semibold">
                Investigation Completed
              </h2>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg bg-navy-900 p-4">
                <p className="text-xs text-slate-400">Severity</p>
                <p className="mt-2 text-xl font-bold text-white">
                  {investigation.severity || 'UNKNOWN'}
                </p>
              </div>

              <div className="rounded-lg bg-navy-900 p-4">
                <p className="text-xs text-slate-400">AI Confidence</p>
                <p className="mt-2 text-xl font-bold text-white">
                  {result.confidence ?? 0}%
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="font-semibold text-white">
              Problem Summary
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              {investigation.summary}
            </p>
          </div>

          <div className="card">
            <h2 className="font-semibold text-white">
              Possible Root Cause
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              {investigation.rootCause}
            </p>
          </div>

          <div className="card">
            <h2 className="font-semibold text-white">
              Related Errors
            </h2>

            {result.relatedErrors?.length ? (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-300">
                {result.relatedErrors.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-slate-400">
                No related errors identified.
              </p>
            )}
          </div>

          <div className="card">
            <h2 className="font-semibold text-white">
              Recommended Fixes
            </h2>

            <ul className="mt-3 space-y-3">
              {investigation.recommendations?.map((item, index) => (
                <li
                  key={index}
                  className="flex gap-3 rounded-lg bg-navy-900 p-3 text-sm text-slate-300"
                >
                  <CheckCircle className="h-5 w-5 shrink-0 text-emerald-400" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
