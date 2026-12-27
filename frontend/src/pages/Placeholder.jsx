import { Construction } from 'lucide-react';

// Temporary page shell. Each one is replaced by the real feature in a later phase.
export default function Placeholder({ title, phase }) {
  return (
    <div>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <div className="card mt-6 flex items-center gap-3 text-slate-400">
        <Construction className="h-5 w-5 text-sev-medium" />
        <p className="text-sm">This page is built in {phase}.</p>
      </div>
    </div>
  );
}
