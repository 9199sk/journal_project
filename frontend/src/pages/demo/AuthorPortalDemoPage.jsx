import { FilePlus2, FileText } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { DemoModeBanner } from '../../components/demo/DemoModeBanner.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { DEMO_AUTHOR_SUBMISSIONS } from '../../data/demoPortalData.js';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

export const AuthorPortalDemoPage = () => {
  useDocumentMeta({
    title: 'Author Portal (Demo Mode)',
    description: 'Interactive Demo Mode preview of Author Portal and Manuscript Submission.',
  });

  const [demoToast, setDemoToast] = useState(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Public Policy');
  const [abstract, setAbstract] = useState('');

  const handleDemoSubmit = (e) => {
    e.preventDefault();
    setDemoToast(
      `Simulated manuscript submission preview for "${title || 'Untitled Sample Manuscript'}". In Version 1 MVP, no real submission or database record is created.`
    );
  };

  return (
    <div>
      <PageHeader
        title="Author Portal"
        eyebrow="Demo Mode Preview"
        subtitle="Preview of Author manuscript tracking and online manuscript submission workflow."
        actions={<Badge tone="gold">Demo Mode</Badge>}
      />

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <DemoModeBanner
          activePath="/demo/author"
          demoToast={demoToast}
          onDismissToast={() => setDemoToast(null)}
        />

        <div className="grid gap-6 lg:grid-cols-5">
          {/* Manuscript Submission Demo */}
          <Card className="lg:col-span-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FilePlus2 className="h-4 w-4 text-navy-800" aria-hidden="true" />
                <h2 className="font-serif text-lg font-bold text-navy-900">
                  Manuscript Submission
                </h2>
              </div>
              <Badge tone="gold">Demo Mode</Badge>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Interactive UI preview for blinded manuscript and title page submission.
            </p>

            <form onSubmit={handleDemoSubmit} className="mt-4 space-y-3.5">
              <Input
                id="demo-ms-title"
                label="Manuscript Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter sample manuscript title..."
              />

              <div className="space-y-1.5">
                <label htmlFor="demo-ms-cat" className="block text-sm font-medium text-slate-700">
                  Subject Category
                </label>
                <select
                  id="demo-ms-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value="Public Policy">Public Policy</option>
                  <option value="Governance">Governance</option>
                  <option value="Development Studies">Development Studies</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="demo-ms-abs" className="block text-sm font-medium text-slate-700">
                  Abstract
                </label>
                <textarea
                  id="demo-ms-abs"
                  rows={3}
                  value={abstract}
                  onChange={(e) => setAbstract(e.target.value)}
                  placeholder="Sample abstract preview..."
                  className="block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>

              <Button type="submit" className="w-full">
                Preview Submission (Demo Mode)
              </Button>
            </form>
          </Card>

          {/* Author Submissions Table Demo */}
          <Card className="lg:col-span-3" padding="p-0">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-navy-800" aria-hidden="true" />
                <h2 className="font-serif text-lg font-bold text-navy-900">
                  My Submissions (Sample Data)
                </h2>
              </div>
              <Badge tone="gold">Demo Mode</Badge>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Tracking ID</th>
                    <th className="px-4 py-3">Title</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Demo Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {DEMO_AUTHOR_SUBMISSIONS.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">{item.id}</td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-navy-900">{item.title}</p>
                        <p className="text-xs text-slate-500">
                          {item.category} &bull; Round {item.round}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone="navy">{item.status}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            setDemoToast(
                              `Viewing sample timeline for ${item.id} (${item.status}). No backend call made.`
                            )
                          }
                        >
                          Inspect
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
