
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Brain,
  AlertCircle,
  CheckCircle,
  FileText,
  Clock,
  Lightbulb,
  LoaderCircle,
} from 'lucide-react';
import api, { errorMessage } from '../services/api.js';

export default function InvestigationDetails() {
  const { id } = useParams();

  const [investigation, setInvestigation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchInvestigation = async () => {
      try {
        const response = await api.get(`/analysis/${id}`);
        setInvestigation(response.data.investigation);
      } catch (err) {
        setError(errorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    fetchInvestigation();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-slate-400">
        <LoaderCircle className="h-5 w-5 animate-spin" />
        Loading investigation details...
      </div>
    );
  }

  if (error || !investigation) {
    return (
      <div className="card space-y-4">
        <p className="text-red-400">
          {error || 'Investigation not found.'}
        </p>
        <Link to="/history" className="btn-ghost w-fit">
          <ArrowLeft size={16} />
          Back to History
        </Link>
      </div>
    );
  }

  const severityColors = {
    LOW: 'text-emerald-400',
    MEDIUM: 'text-yellow-400',
    HIGH: 'text-orange-400',
    CRITICAL: 'text-red-400',
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        to="/history"
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
      >
        <ArrowLeft size={17} />
        Back to History
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-white">
          Investigation Details
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Detailed results of your AI-powered log investigation.
        </p>
      </div>

      <div className="card space-y-4">
        <div className="flex items-center gap-3">
          <FileText className="h-6 w-6 text-brand-400" />
          <div>
            <p className="font-semibold text-white">
              {investigation.logFileId?.originalName || 'Unknown log file'}
            </p>
            <p className="text-xs text-slate-500">
              Investigation ID: {investigation._id}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 border-t border-navy-600 pt-4">
          <div>
            <p className="text-xs text-slate-500">Severity</p>
            <p className={`mt-1 font-bold ${
              severityColors[investigation.severity] || 'text-slate-400'
            }`}>
              {investigation.severity || 'NOT AVAILABLE'}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Status</p>
            <p className="mt-1 font-semibold text-white">
              {investigation.status}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Date</p>
            <p className="mt-1 flex items-center gap-1 text-sm text-slate-300">
              <Clock size={14} />
              {new Date(investigation.createdAt).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {investigation.status === 'completed' ? (
        <>
          <div className="card">
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-brand-400" />
              <h2 className="font-semibold text-white">
                Problem Summary
              </h2>
            </div>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              {investigation.summary || 'No summary available.'}
            </p>
          </div>

          <div className="card">
            <h2 className="font-semibold text-white">
              Possible Root Cause
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              {investigation.rootCause || 'No root cause available.'}
            </p>
          </div>

          <div className="card">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-yellow-400" />
              <h2 className="font-semibold text-white">
                Recommended Fixes
              </h2>
            </div>

            {investigation.recommendations?.length ? (
              <ul className="mt-4 space-y-3">
                {investigation.recommendations.map((item, index) => (
                  <li key={index} className="flex gap-3 text-sm text-slate-300">
                    <CheckCircle className="h-5 w-5 shrink-0 text-emerald-400" />
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-slate-400">
                No recommendations available.
              </p>
            )}
          </div>
        </>
      ) : (
        <div className="card flex items-center gap-3">
          <AlertCircle className="h-6 w-6 text-yellow-400" />
          <div>
            <p className="font-semibold text-white">
              Investigation was not completed
            </p>
            <p className="mt-1 text-sm text-slate-400">
              AI results are unavailable for this investigation.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
