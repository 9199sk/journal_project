import { Eye, Info, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../ui/Badge.jsx';

const DEMO_TABS = [
  { label: 'Author Portal (Demo)', to: '/demo/author' },
  { label: 'Reviewer Portal (Demo)', to: '/demo/reviewer' },
  { label: 'Editor Portal & Analytics (Demo)', to: '/demo/editor' },
];

export const DemoModeBanner = ({ activePath, demoToast, onDismissToast }) => {
  return (
    <div className="space-y-4">
      <div className="rounded-md border border-gold-500/40 bg-gold-100 px-5 py-4 text-gold-700">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Eye className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="gold">DEMO MODE</Badge>
                <span className="font-serif text-base font-bold text-navy-900">
                  Interactive Version 2 Workflow Preview (Sample Data Only)
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">
                This portal demonstrates upcoming Version 2 workflows using static sample data. No
                database writes, emails, or real manuscript operations occur in Demo Mode.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {DEMO_TABS.map((tab) => (
              <Link
                key={tab.to}
                to={tab.to}
                className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activePath === tab.to
                    ? 'border-navy-900 bg-navy-900 text-white'
                    : 'border-gold-500/40 bg-white text-navy-900 hover:bg-navy-50'
                }`}
              >
                {tab.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {demoToast && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-md border border-teal-700/30 bg-teal-50 px-4 py-3 text-sm text-teal-800 shadow-sm"
        >
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              <strong>Demo Mode Notice:</strong> {demoToast}
            </span>
          </div>
          <button
            type="button"
            onClick={onDismissToast}
            aria-label="Dismiss demo notice"
            className="rounded p-1 hover:bg-teal-700/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};
