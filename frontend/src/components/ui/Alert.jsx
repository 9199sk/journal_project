import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

const ALERT_STYLES = {
  info: {
    container: 'border-navy-100 bg-navy-50 text-navy-900',
    Icon: Info,
  },
  success: {
    container: 'border-teal-700/20 bg-teal-50 text-teal-800',
    Icon: CheckCircle2,
  },
  error: {
    container: 'border-red-200 bg-red-50 text-red-800',
    Icon: AlertCircle,
  },
  warning: {
    container: 'border-gold-500/30 bg-gold-100 text-gold-700',
    Icon: AlertCircle,
  },
};

export const Alert = ({ variant = 'info', title, children, className = '' }) => {
  const { container, Icon } = ALERT_STYLES[variant] || ALERT_STYLES.info;

  return (
    <div role="alert" className={`flex gap-3 rounded-md border p-4 text-sm ${container} ${className}`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="space-y-1">
        {title && <p className="font-semibold">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
};
