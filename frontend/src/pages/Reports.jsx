
import { useEffect, useState } from 'react';
import {
  FileText,
  Brain,
  CheckCircle,
  AlertCircle,
  LoaderCircle,
  BarChart3,
  PieChart as PieIcon,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import api, { errorMessage } from '../services/api.js';

const COLORS = ['#10b981', '#eab308', '#f97316', '#ef4444'];

export default function Reports() {
  const [logs, setLogs] = useState([]);
  const [investigations, setInvestigations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const [logsResponse, historyResponse] = await Promise.all([
          api.get('/logs'),
          api.get('/analysis/history'),
        ]);

        setLogs(logsResponse.data.logs || []);
        setInvestigations(
          historyResponse.data.investigations || []
        );
      } catch (err) {
        setError(errorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  const completed = investigations.filter(
    (item) => item.status === 'completed'
  ).length;

  const failed = investigations.filter(
    (item) => item.status === 'failed'
  ).length;

  const severityData = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map(
    (level) => ({
      name: level,
      value: investigations.filter(
        (item) =>
          item.status === 'completed' &&
          item.severity === level
      ).length,
    })
  );

  const statusData = [
    { name: 'Completed', count: completed },
    { name: 'Failed', count: failed },
  ];

  const recentInvestigations = investigations.slice(0, 5);

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-slate-400">
        <LoaderCircle className="h-5 w-5 animate-spin" />
        Loading reports...
      </div>
    );
  }

  if (error) {
    return (
      <div className="card flex items-center gap-2 text-sm text-red-400">
        <AlertCircle size={18} />
        {error}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">
          Reports & Analytics
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Understand your application logs and AI investigation performance.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="card">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Uploaded Logs</p>
            <FileText className="text-blue-400" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">
            {logs.length}
          </p>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Total Investigations</p>
            <Brain className="text-brand-400" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">
            {investigations.length}
          </p>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Completed</p>
            <CheckCircle className="text-emerald-400" />
          </div>
          <p className="mt-3 text-3xl font-bold text-emerald-400">
            {completed}
          </p>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Failed</p>
            <AlertCircle className="text-red-400" />
          </div>
          <p className="mt-3 text-3xl font-bold text-red-400">
            {failed}
          </p>
        </div>

      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">

        {/* Severity Chart */}
        <div className="card">
          <div className="mb-5 flex items-center gap-2">
            <PieIcon className="text-brand-400" />
            <h2 className="font-semibold text-white">
              Severity Distribution
            </h2>
          </div>

          {completed === 0 ? (
            <p className="py-16 text-center text-sm text-slate-400">
              No completed investigations available yet.
            </p>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={severityData.filter((item) => item.value > 0)}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label
                  >
                    {severityData
                      .filter((item) => item.value > 0)
                      .map((item) => (
                        <Cell
                          key={item.name}
                          fill={
                            COLORS[
                              ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
                                .indexOf(item.name)
                            ]
                          }
                        />
                      ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Status Chart */}
        <div className="card">
          <div className="mb-5 flex items-center gap-2">
            <BarChart3 className="text-brand-400" />
            <h2 className="font-semibold text-white">
              Investigation Status
            </h2>
          </div>

          {investigations.length === 0 ? (
            <p className="py-16 text-center text-sm text-slate-400">
              No investigation records available yet.
            </p>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#334155"
                  />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis
                    allowDecimals={false}
                    stroke="#94a3b8"
                  />
                  <Tooltip />
                  <Bar
                    dataKey="count"
                    fill="#818cf8"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

      </div>

      {/* Severity Summary */}
      <div className="card space-y-4">
        <h2 className="font-semibold text-white">
          Severity Summary
        </h2>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {severityData.map((item) => (
            <div
              key={item.name}
              className="rounded-lg bg-navy-900 p-4"
            >
              <p className="text-xs text-slate-400">
                {item.name}
              </p>
              <p className="mt-2 text-2xl font-bold text-white">
                {item.value}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Investigations
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Investigations */}
      <div className="card space-y-4">
        <h2 className="font-semibold text-white">
          Recent Investigations
        </h2>

        {recentInvestigations.length === 0 ? (
          <p className="text-sm text-slate-400">
            No investigations available.
          </p>
        ) : (
          <div className="space-y-3">
            {recentInvestigations.map((item) => (
              <div
                key={item._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-navy-900 p-4"
              >
                <div>
                  <p className="text-sm font-medium text-white">
                    {item.logFileId?.originalName || 'Unknown log file'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-400">
                    {item.status}
                  </span>
                  <span className="rounded-full bg-navy-700 px-3 py-1 text-xs text-slate-200">
                    {item.severity || 'PENDING'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
