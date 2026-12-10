import { Calendar, Layers } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { PlaceholderBanner } from '../../components/common/PlaceholderBanner.jsx';
import { ArticleCard } from '../../components/journal/ArticleCard.jsx';
import { Alert } from '../../components/ui/Alert.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Spinner } from '../../components/ui/Spinner.jsx';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';
import { fetchCurrentIssue } from '../../services/public.api.js';

export const CurrentIssuePage = () => {
  const [state, setState] = useState({
    loading: true,
    issue: null,
    articles: [],
    isFallback: false,
    error: null,
  });

  useDocumentMeta({
    title: state.issue ? `Current Issue — ${state.issue.title}` : 'Current Issue',
    description: 'Latest published volume and issue table of contents.',
  });

  useEffect(() => {
    let active = true;
    fetchCurrentIssue()
      .then((res) => {
        if (!active) return;
        setState({
          loading: false,
          issue: res.data?.issue || null,
          articles: res.data?.articles || [],
          isFallback: res.isFallback,
          error: null,
        });
      })
      .catch((err) => {
        if (!active) return;
        setState({
          loading: false,
          issue: null,
          articles: [],
          isFallback: false,
          error: err.message || 'Unable to load current issue.',
        });
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <PageHeader
        title="Current Issue"
        eyebrow="Latest Publication"
        subtitle="Explore the active volume, issue metadata, and full table of contents."
        actions={
          <Link
            to="/archives"
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-navy-900 hover:bg-slate-50"
          >
            Browse Archives
          </Link>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <PlaceholderBanner show={state.isFallback} />

        {state.loading && (
          <div className="py-12 text-center">
            <Spinner label="Loading current issue..." />
          </div>
        )}

        {!state.loading && state.error && (
          <Alert variant="error" title="Error loading current issue">
            {state.error}
          </Alert>
        )}

        {!state.loading && !state.error && !state.issue && (
          <EmptyState
            title="No current issue published"
            description="Check back once the editorial office publishes an active issue."
          />
        )}

        {!state.loading && state.issue && (
          <div className="space-y-8">
            <Card className="bg-navy-50/50">
              <div className="flex flex-wrap items-center gap-3">
                <Badge tone="navy">
                  Volume {state.issue.volume} &bull; Issue {state.issue.issueNumber}
                </Badge>
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Publication Year: {state.issue.publicationYear}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  {state.articles.length} Article(s)
                </span>
              </div>
              <h2 className="mt-3 font-serif text-2xl font-bold text-navy-900">
                {state.issue.title}
              </h2>
            </Card>

            <div>
              <h3 className="mb-4 font-serif text-xl font-bold text-navy-900">
                Table of Contents
              </h3>
              {state.articles.length === 0 ? (
                <EmptyState
                  title="No articles in this issue yet"
                  description="Articles assigned to this issue will appear here once published."
                />
              ) : (
                <div className="space-y-4">
                  {state.articles.map((article) => (
                    <ArticleCard key={article._id} article={article} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
