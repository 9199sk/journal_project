import { ClipboardCheck, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { DemoModeBanner } from '../../components/demo/DemoModeBanner.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { DEMO_REVIEW_INVITATIONS } from '../../data/demoPortalData.js';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

export const ReviewerPortalDemoPage = () => {
  useDocumentMeta({
    title: 'Reviewer Portal (Demo Mode)',
    description: 'Interactive Demo Mode preview of Peer Review Workflow and Reviewer Portal.',
  });

  const [demoToast, setDemoToast] = useState(null);
  const [selectedId, setSelectedId] = useState(DEMO_REVIEW_INVITATIONS[1].id);
  const [recommendation, setRecommendation] = useState('minor_revision');
  const [comments, setComments] = useState('');

  const handleSubmitDemoReview = (e) => {
    e.preventDefault();
    setDemoToast(
      `Simulated peer review submission (${recommendation}) for ${selectedId}. In Demo Mode, no review is saved to any database.`
    );
  };

  return (
    <div>
      <PageHeader
        title="Reviewer Portal"
        eyebrow="Demo Mode Preview"
        subtitle="Preview of double-blind review invitations and structured peer review evaluation workflow."
        actions={<Badge tone="gold">Demo Mode</Badge>}
      />

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <DemoModeBanner
          activePath="/demo/reviewer"
          demoToast={demoToast}
          onDismissToast={() => setDemoToast(null)}
        />

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-navy-800" aria-hidden="true" />
                <h2 className="font-serif text-lg font-bold text-navy-900">
                  Assigned Manuscripts (Blinded)
                </h2>
              </div>
              <Badge tone="gold">Demo Mode</Badge>
            </div>

            <div className="mt-4 space-y-3">
              {DEMO_REVIEW_INVITATIONS.map((inv) => (
                <div
                  key={inv.id}
                  className={`rounded-md border p-4 ${
                    selectedId === inv.id ? 'border-navy-700 bg-navy-50/40' : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-slate-500">{inv.manuscriptId}</span>
                    <Badge tone="teal">{inv.status}</Badge>
                  </div>
                  <h3 className="mt-1.5 font-serif text-base font-bold text-navy-900">
                    {inv.blindedTitle}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">{inv.abstract}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setSelectedId(inv.id);
                        setDemoToast(`Loaded sample blinded manuscript ${inv.manuscriptId}.`);
                      }}
                    >
                      Open Evaluation Form
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        setDemoToast(
                          `Simulated invitation response for ${inv.manuscriptId}. No backend mutation occurred.`
                        )
                      }
                    >
                      Accept / Decline (Demo)
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="h-4 w-4 text-teal-700" aria-hidden="true" />
                <h2 className="font-serif text-lg font-bold text-navy-900">
                  Peer Review Workflow Form
                </h2>
              </div>
              <Badge tone="gold">Demo Mode</Badge>
            </div>

            <form onSubmit={handleSubmitDemoReview} className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="demo-rec" className="block text-sm font-medium text-slate-700">
                  Editorial Recommendation
                </label>
                <select
                  id="demo-rec"
                  value={recommendation}
                  onChange={(e) => setRecommendation(e.target.value)}
                  className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value="accept">Accept</option>
                  <option value="minor_revision">Minor Revision</option>
                  <option value="major_revision">Major Revision</option>
                  <option value="reject">Reject</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="demo-comments" className="block text-sm font-medium text-slate-700">
                  Comments to Author (Anonymized)
                </label>
                <textarea
                  id="demo-comments"
                  rows={4}
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="Enter sample peer review feedback..."
                  className="block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>

              <Button type="submit" className="w-full">
                Submit Peer Review (Demo Mode)
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};
