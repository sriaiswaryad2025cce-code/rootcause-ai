
import { useState } from 'react';
import { UploadCloud, FileText, CheckCircle, AlertCircle, X } from 'lucide-react';
import api, { errorMessage } from '../services/api.js';

export default function Upload() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];

    setError('');
    setResult(null);

    if (!selectedFile) return;

    const extension = selectedFile.name.split('.').pop().toLowerCase();

    if (!['log', 'txt'].includes(extension)) {
      setError('Only .log and .txt files are allowed.');
      setFile(null);
      event.target.value = '';
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('File size must be less than or equal to 5 MB.');
      setFile(null);
      event.target.value = '';
      return;
    }

    setFile(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a log file first.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setResult(null);

      const formData = new FormData();
      formData.append('file', file);

      const response = await api.post('/logs/upload', formData);

      setResult(response.data);
      setFile(null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Upload Logs</h1>
        <p className="mt-1 text-sm text-slate-400">
          Upload application logs for parsing and AI-powered investigation.
        </p>
      </div>

      <div className="card space-y-6">
        <div>
          <h2 className="font-semibold text-white">Select Log File</h2>
          <p className="mt-1 text-sm text-slate-400">
            Supported formats: .log and .txt (maximum 5 MB).
          </p>
        </div>

        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-navy-600 bg-navy-900/50 px-6 py-12 text-center transition hover:border-brand-500">
          <UploadCloud className="mb-4 h-12 w-12 text-brand-400" />

          <span className="font-medium text-white">
            Click to select a log file
          </span>

          <span className="mt-2 text-xs text-slate-500">
            LOG or TXT files only
          </span>

          <input
            type="file"
            accept=".log,.txt,text/plain"
            className="hidden"
            onChange={handleFileChange}
            disabled={loading}
          />
        </label>

        {file && (
          <div className="flex items-center justify-between gap-3 rounded-lg bg-navy-900 p-4">
            <div className="flex min-w-0 items-center gap-3">
              <FileText className="h-6 w-6 shrink-0 text-brand-400" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-white">
                  {file.name}
                </p>
                <p className="text-xs text-slate-500">
                  {(file.size / 1024).toFixed(2)} KB
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setFile(null)}
              disabled={loading}
              className="text-slate-400 hover:text-red-400"
              aria-label="Remove selected file"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={handleUpload}
          disabled={!file || loading}
          className="btn-primary w-full"
        >
          <UploadCloud size={18} />
          {loading ? 'Uploading and parsing...' : 'Upload Log File'}
        </button>
      </div>

      {result && (
        <div className="card space-y-5">
          <div className="flex items-center gap-2 text-emerald-400">
            <CheckCircle size={22} />
            <h2 className="font-semibold">Upload Successful</h2>
          </div>

          <p className="text-sm text-slate-300">
            {result.message}
          </p>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {Object.entries(result.summary || {}).map(([key, value]) => (
              <div key={key} className="rounded-lg bg-navy-900 p-3">
                <p className="text-xs capitalize text-slate-400">
                  {key.replace(/([A-Z])/g, ' $1')}
                </p>
                <p className="mt-1 text-xl font-bold text-white">
                  {value}
                </p>
              </div>
            ))}
          </div>

          {result.entriesPreview?.length > 0 && (
            <div>
              <h3 className="mb-3 font-medium text-white">
                Parsed Log Preview
              </h3>

              <div className="max-h-64 space-y-2 overflow-y-auto">
                {result.entriesPreview.map((entry) => (
                  <div
                    key={entry.lineNumber}
                    className="rounded-lg bg-navy-900 p-3 text-xs"
                  >
                    <span className="text-brand-400">
                      Line {entry.lineNumber}
                    </span>
                    <span className="mx-2 text-slate-500">
                      {entry.level.toUpperCase()}
                    </span>
                    <p className="mt-1 break-words text-slate-300">
                      {entry.message}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="text-sm text-slate-400">
            Your log file is uploaded and parsed. You can now proceed to AI investigation.
          </p>
        </div>
      )}
    </div>
  );
}
