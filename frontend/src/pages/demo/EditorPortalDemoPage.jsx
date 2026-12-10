import { BarChart3, Bell, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { DemoModeBanner } from '../../components/demo/DemoModeBanner.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import {
  DEMO_ANALYTICS,
  DEMO_EDITORIAL_QUEUE,
  DEMO_NOTIFICATIONS,
  DEMO_REVIEWERS_POOL,
} from '../../data/demoPortalData.js';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

export const EditorPortalDemoPage = () => {
  useDocumentMeta({
    title: 'Editor Portal & Analytics (Demo Mode)',
    description:
      'Interactive Demo Mode preview of Editor Portal, Reviewer Assignment, Editorial Analytics, and Advanced Notifications.',
  });

  const [demoToast, setDemoToast] = useState(null);
  const [selectedReviewer, setSelectedReviewer] = useState(DEMO_REVIEWERS_POOL[0].id);

  return (
    <div>
      <PageHeader
        title="Editor Portal & Editorial Analytics"
        eyebrow="Demo Mode Preview"
        subtitle="Preview of editorial screening queue, reviewer assignment, analytics, and notifications."
        actions={<Badge tone="gold">Demo Mode</Badge>}
      />

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <DemoModeBanner
          activePath="/demo/editor"
          demoToast={demoToast}
          onDismissToast={() => setDemoToast(null)}
        />

        {/* Editorial Analytics Demo */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-navy-800" aria-hidden="true" />
              <h2 className="font-serif text-lg font-bold text-navy-900">Editorial Analytics</h2>
            </div>
            <Badge tone="gold">Demo Mode</Badge>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DEMO_ANALYTICS.map((metric) => (
              <Card key={metric.label} padding="p-4">
                <p className="text-xs font-medium text-slate-500">{metric.label}</p>
                <p className="mt-1.5 font-serif text-2xl font-bold text-navy-900">{metric.value}</p>
                <p className="mt-0.5 text-[11px] text-gold-700">{metric.note}</p>
              </Card>
            ))}
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Editorial Queue & Reviewer Assignment Demo */}
          <Card className="lg:col-span-2" padding="p-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
              <div className="flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-navy-800" aria-hidden="true" />
                <h2 className="font-serif text-lg font-bold text-navy-900">
                  Editorial Queue &amp; Reviewer Assignment
                </h2>
              </div>
              <Badge tone="gold">Demo Mode</Badge>
            </div>

            <div className="border-b border-slate-100 bg-slate-50 px-5 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-600">Sample Reviewer Pool:</span>
                <select
                  value={selectedReviewer}
                  onChange={(e) => setSelectedReviewer(e.target.value)}
                  aria-label="Select demo reviewer"
                  className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-800"
                >
                  {DEMO_REVIEWERS_POOL.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.expertise})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="divide-y divide-slate-200">
              {DEMO_EDITORIAL_QUEUE.map((ms) => (
                <div
                  key={ms.id}
                  className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-slate-500">{ms.id}</span>
                      <Badge tone="navy">{ms.stage}</Badge>
                      <span className="text-xs text-slate-500">
                        {ms.assignedReviewers} reviewer(s) &bull; {ms.daysInStage}d in stage
                      </span>
                    </div>
                    <p className="mt-1 font-serif text-sm font-bold text-navy-900">{ms.title}</p>
                    <p className="text-xs text-slate-600">{ms.author}</p>
                  </div>

                  <div className="flex shrink-0 gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        const rev = DEMO_REVIEWERS_POOL.find((r) => r.id === selectedReviewer);
                        setDemoToast(
                          `Simulated assigning ${rev?.name || 'reviewer'} to ${ms.id}. No database change occurred.`
                        );
                      }}
                    >
                      Assign Reviewer
                    </Button>
                    <Button
                      size="sm"
                      onClick={() =>
                        setDemoToast(
                          `Opened sample decision preview for ${ms.id}. Real editorial workflow is planned for Version 2.`
                        )
                      }
                    >
                      Decision
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Advanced Notifications Demo */}
          <Card>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-gold-600" aria-hidden="true" />
                <h2 className="font-serif text-base font-bold text-navy-900">
                  Advanced Notifications
                </h2>
              </div>
              <Badge tone="gold">Demo Mode</Badge>
            </div>

            <div className="mt-4 space-y-3">
              {DEMO_NOTIFICATIONS.map((n) => (
                <div key={n.id} className="rounded border border-slate-200 bg-slate-50/70 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-navy-900">{n.title}</p>
                    <span className="text-[11px] text-slate-500">{n.time}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{n.detail}</p>
                </div>
              ))}
            </div>

            <Button
              variant="secondary"
              size="sm"
              className="mt-4 w-full"
              onClick={() =>
                setDemoToast(
                  'Simulated marking all demo notifications as read. No backend request was sent.'
                )
              }
            >
              Mark All Read (Demo Mode)
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
};
