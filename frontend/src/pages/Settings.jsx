
import { useEffect, useState } from 'react';
import { User, Shield, Save, LoaderCircle, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import api, { errorMessage } from '../services/api.js';

export default function Settings() {
  const { user, setUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [anomalyThreshold, setAnomalyThreshold] = useState(
    user?.settings?.anomalyThreshold ?? 3
  );
  const [slowResponseMs, setSlowResponseMs] = useState(
    user?.settings?.slowResponseMs ?? 1000
  );

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setAnomalyThreshold(user.settings?.anomalyThreshold ?? 3);
    setSlowResponseMs(user.settings?.slowResponseMs ?? 1000);
  }, [user]);

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');

    try {
      const response = await api.patch('/auth/me', {
        name: name.trim(),
        settings: {
          anomalyThreshold: Number(anomalyThreshold),
          slowResponseMs: Number(slowResponseMs),
        },
      });

      setUser(response.data.user);
      setMessage('Settings saved successfully!');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return <p className="text-slate-400">Loading profile...</p>;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage your profile and investigation preferences.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <section className="card space-y-5">
          <div className="flex items-center gap-3">
            <User className="h-5 w-5 text-brand-400" />
            <h2 className="font-semibold text-white">Profile Information</h2>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Full Name
            </label>
            <input
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              minLength={2}
              maxLength={60}
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Email Address
            </label>
            <input
              className="input opacity-70"
              value={user.email || ''}
              disabled
            />
            <p className="mt-1 text-xs text-slate-500">
              Email address cannot be changed here.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Account Role
            </label>
            <input
              className="input opacity-70"
              value={user.role || 'member'}
              disabled
            />
          </div>
        </section>

        <section className="card space-y-5">
          <div className="flex items-center gap-3">
            <Shield className="h-5 w-5 text-brand-400" />
            <h2 className="font-semibold text-white">
              Investigation Preferences
            </h2>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Anomaly Threshold: {anomalyThreshold}
            </label>
            <input
              type="range"
              className="w-full accent-violet-500"
              min="1"
              max="10"
              value={anomalyThreshold}
              onChange={(e) => setAnomalyThreshold(e.target.value)}
            />
            <p className="mt-1 text-xs text-slate-500">
              Sensitivity threshold for anomaly detection (1–10).
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Slow Response Threshold (milliseconds)
            </label>
            <input
              type="number"
              className="input"
              min="50"
              max="60000"
              step="50"
              value={slowResponseMs}
              onChange={(e) => setSlowResponseMs(e.target.value)}
              required
            />
            <p className="mt-1 text-xs text-slate-500">
              Responses taking longer than this value can be treated as slow.
            </p>
          </div>
        </section>

        {message && (
          <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-400">
            <CheckCircle size={18} />
            {message}
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 rounded-lg bg-red-500/10 p-3 text-sm text-red-300">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={saving || !name.trim() || name.trim().length < 2}
          className="btn-primary"
        >
          {saving ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}
