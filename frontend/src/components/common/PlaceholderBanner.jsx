import { Info } from 'lucide-react';

export const PlaceholderBanner = ({ show }) => {
  if (!show) return null;

  return (
    <div className="mb-6 flex items-start gap-2.5 rounded-md border border-gold-500/30 bg-gold-100/80 px-4 py-2.5 text-xs text-gold-700">
      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <p>
        <strong>Temporary Development Content:</strong> Live database records for this section are
        not yet populated. Administrator-managed content from the backend API will automatically
        replace these placeholders once configured.
      </p>
    </div>
  );
};
