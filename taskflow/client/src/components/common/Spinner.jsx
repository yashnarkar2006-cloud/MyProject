import { Loader2 } from 'lucide-react';

export default function Spinner({ size = 18, className = '' }) {
  return <Loader2 size={size} className={`animate-spin ${className}`} aria-label="Loading" />;
}

export function PageLoader() {
  return (
    <div className="flex h-screen items-center justify-center">
      <Spinner size={32} className="text-primary-500" />
    </div>
  );
}
