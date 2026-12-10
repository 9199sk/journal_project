import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { PlaceholderBanner } from '../../components/common/PlaceholderBanner.jsx';
import { Alert } from '../../components/ui/Alert.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Spinner } from '../../components/ui/Spinner.jsx';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';
import { fetchJournalContentBySlug } from '../../services/public.api.js';

const POLICY_SIDEBAR_LINKS = [
  { label: 'About the Journal', to: '/about' },
  { label: 'Aims and Scope', to: '/aims-and-scope' },
  { label: 'Author Guidelines', to: '/author-guidelines' },
  { label: 'Publication Ethics', to: '/publication-ethics' },
  { label: 'Peer Review Policy', to: '/peer-review-policy' },
  { label: 'Copyright Policy', to: '/copyright-policy' },
  { label: 'Open Access Policy', to: '/open-access-policy' },
];

export const CmsSectionPage = ({ slug, fallbackTitle, eyebrow = 'Journal Information' }) => {
  const [state, setState] = useState({
    loading: true,
    data: null,
    isFallback: false,
    error: null,
  });

  useDocumentMeta({
    title: state.data?.title || fallbackTitle,
    description: `${state.data?.title || fallbackTitle} — Academic Journal policy and scholarly information.`,
  });

  useEffect(() => {
    let active = true;
    setState({ loading: true, data: null, isFallback: false, error: null });

    fetchJournalContentBySlug(slug)
      .then((res) => {
        if (!active) return;
        setState({ loading: false, data: res.data, isFallback: res.isFallback, error: null });
      })
      .catch((err) => {
        if (!active) return;
        setState({
          loading: false,
          data: null,
          isFallback: false,
          error: err.message || 'Unable to load section content.',
        });
      });

    return () => {
      active = false;
    };
  }, [slug]);

  return (
    <div>
      <PageHeader
        title={state.data?.title || fallbackTitle}
        eyebrow={eyebrow}
        subtitle="Official journal policy and editorial documentation."
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-4">
          <aside className="lg:col-span-1">
            <Card padding="p-4">
              <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-500">
                Journal Sections
              </h2>
              <nav className="mt-3 space-y-1" aria-label="Policy navigation">
                {POLICY_SIDEBAR_LINKS.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`block rounded px-3 py-2 text-sm transition-colors ${
                      item.to === `/${slug}`
                        ? 'bg-navy-900 font-medium text-white'
                        : 'text-slate-700 hover:bg-navy-50 hover:text-navy-900'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </Card>
          </aside>

          <div className="lg:col-span-3">
            <PlaceholderBanner show={state.isFallback} />

            {state.loading && (
              <div className="py-12">
                <Spinner label="Loading section..." />
              </div>
            )}

            {!state.loading && state.error && (
              <Alert variant="error" title="Content Unavailable">
                {state.error}
              </Alert>
            )}

            {!state.loading && state.data && (
              <Card>
                <div className="prose prose-slate max-w-none">
                  <div className="whitespace-pre-line text-sm leading-7 text-slate-700 sm:text-base sm:leading-7">
                    {state.data.content}
                  </div>
                </div>
                {state.data.updatedAt && (
                  <p className="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-500">
                    Last updated: {new Date(state.data.updatedAt).toLocaleDateString()}
                  </p>
                )}
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
