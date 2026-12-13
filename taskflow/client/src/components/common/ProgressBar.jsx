export default function ProgressBar({ value, color = 'bg-primary-500', className = '' }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div
      className={`h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-night-700 ${className}`}
      role="progressbar"
      aria-valuenow={v}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${v}%` }} />
    </div>
  );
}
