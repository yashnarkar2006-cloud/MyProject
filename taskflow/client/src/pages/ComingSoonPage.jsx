import { Link } from 'react-router-dom';
import { Hammer } from 'lucide-react';

// Honest placeholder for pages scheduled for later phases. Contains no fake controls.
export default function ComingSoonPage({ title, phase, description }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <span className="rounded-2xl bg-primary-50 p-4 text-primary-600 dark:bg-primary-500/10 dark:text-primary-300">
        <Hammer size={28} />
      </span>
      <h1 className="mt-5 text-2xl font-bold">{title}</h1>
      <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">{description}</p>
      <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-primary-500">Planned for {phase}</p>
      <Link to="/" className="btn-primary mt-6">
        Back to dashboard
      </Link>
    </div>
  );
}
