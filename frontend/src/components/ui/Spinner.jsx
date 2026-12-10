import { Loader2 } from 'lucide-react';

export const Spinner = ({ label = 'Loading...', size = 'md' }) => {
  const sizeClass = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-8 w-8' : 'h-5 w-5';

  return (
    <div className="inline-flex items-center gap-2 text-sm text-slate-600" role="status">
      <Loader2 className={`${sizeClass} animate-spin text-navy-800`} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
};
