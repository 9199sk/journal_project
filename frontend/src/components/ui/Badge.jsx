const TONE_CLASSES = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  navy: 'bg-navy-50 text-navy-900 border-navy-100',
  teal: 'bg-teal-50 text-teal-800 border-teal-700/20',
  gold: 'bg-gold-100 text-gold-700 border-gold-500/30',
  danger: 'bg-red-50 text-red-800 border-red-200',
};

export const Badge = ({ children, tone = 'neutral', className = '' }) => {
  const toneClass = TONE_CLASSES[tone] || TONE_CLASSES.neutral;
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium ${toneClass} ${className}`}
    >
      {children}
    </span>
  );
};
