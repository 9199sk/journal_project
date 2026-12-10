import { CheckSquare, FileCheck2, Lock, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

const CHECKLIST_ITEMS = [
  'Manuscript is original, unpublished, and not under concurrent review elsewhere.',
  'Blinded Manuscript file (PDF or DOCX) has all author names, affiliations, and metadata removed.',
  'Separate Title Page prepared with complete author names, affiliations, ORCID iDs, and corresponding author email.',
  'Structured abstract (150–250 words) and 1–12 relevant keywords included.',
  'All co-authors have approved the submission and conflict-of-interest declarations are accurate.',
];

export const SubmitManuscriptInfoPage = () => {
  useDocumentMeta({
    title: 'Submit Manuscript',
    description: 'Manuscript submission checklist, double-blind requirements, and Author Portal access.',
  });

  return (
    <div>
      <PageHeader
        title="Submit a Manuscript"
        eyebrow="For Authors"
        subtitle="Review pre-submission requirements before uploading your manuscript through the authenticated Author Portal."
      />

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Card>
              <h2 className="font-serif text-xl font-bold text-navy-900">
                Pre-Submission Checklist
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                All submissions undergo initial editorial screening before entering double-blind
                peer review.
              </p>

              <ul className="mt-5 space-y-3">
                {CHECKLIST_ITEMS.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-slate-700">
                    <CheckSquare
                      className="mt-0.5 h-4 w-4 shrink-0 text-teal-700"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
                <Link
                  to="/register"
                  className="rounded-md bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
                >
                  Create Author Account
                </Link>
                <Link
                  to="/login"
                  className="rounded-md border border-slate-300 px-5 py-2.5 text-sm font-medium text-navy-900 hover:bg-slate-50"
                >
                  Sign In to Author Portal
                </Link>
                <Link
                  to="/author-guidelines"
                  className="rounded-md px-4 py-2.5 text-sm font-medium text-teal-700 hover:bg-teal-50"
                >
                  View Author Guidelines
                </Link>
              </div>
            </Card>
          </div>

          <div className="space-y-4">
            <Card padding="p-5">
              <div className="flex items-center gap-2 text-navy-900">
                <Shield className="h-4 w-4 text-teal-700" aria-hidden="true" />
                <h3 className="font-serif text-base font-bold">Double-Blind Standard</h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Reviewers only receive your blinded manuscript and supplementary files—your identity
                and Title Page remain strictly hidden during peer review.
              </p>
            </Card>

            <Card padding="p-5">
              <div className="flex items-center gap-2 text-navy-900">
                <Lock className="h-4 w-4 text-navy-800" aria-hidden="true" />
                <h3 className="font-serif text-base font-bold">Confidential Storage</h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Unpublished manuscripts are stored in private cloud storage accessible only via
                authorized, short-lived signed links.
              </p>
            </Card>

            <Card padding="p-5">
              <div className="flex items-center gap-2 text-navy-900">
                <FileCheck2 className="h-4 w-4 text-gold-600" aria-hidden="true" />
                <h3 className="font-serif text-base font-bold">Need Assistance?</h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Questions about scope fit or formatting?{' '}
                <Link to="/contact" className="font-semibold text-teal-700 hover:underline">
                  Contact the Editorial Office
                </Link>
                .
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
