import { Calendar } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { PlaceholderBanner } from '../../components/common/PlaceholderBanner.jsx';
import { SearchBar } from '../../components/common/SearchBar.jsx';
import { ArticleCard } from '../../components/journal/ArticleCard.jsx';
import { Alert } from '../../components/ui/Alert.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { Spinner } from '../../components/ui/Spinner.jsx';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';
import { fetchPublishedArchives } from '../../services/public.api.js';

export const ArchivesPage = () => {
  useDocumentMeta({
    title: 'Archives',
    description: 'Browse published research documents grouped by publication year.',
  });

  const [search, setSearch] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [page, setPage] = useState(1);

  const [state, setState] = useState({
    loading: true,
    years: [],
    meta: null,
    isFallback: false,
    error: null,
  });

  useEffect(() => {
    setPage(1);
  }, [search, selectedYear]);

  useEffect(() => {
    let active = true;
    setState((prev) => ({ ...prev, loading: true, error: null }));

    fetchPublishedArchives({ search, publicationYear: selectedYear, page, limit: 20 })
      .then((res) => {
        if (!active) return;
        setState({
          loading: false,
          years: res.years || [],
          meta: res.meta,
          isFallback: res.isFallback,
          error: null,
        });
      })
      .catch((err) => {
        if (!active) return;
        setState({
          loading: false,
          years: [],
          meta: null,
          isFallback: false,
          error: err.message || 'Failed to load published archives.',
        });
      });

    return () => {
      active = false;
    };
  }, [search, selectedYear, page]);

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 8 }, (_, idx) => currentYear - idx);

  return (
    <div>
      <PageHeader
        title="Journal Archives"
        eyebrow="Published Volumes & Years"
        subtitle="Browse published research documents grouped chronologically by publication year."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              aria-label="Filter by publication year"
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-700 focus:outline-none focus:ring-1 focus:ring-navy-700"
            >
              <option value="">All Years</option>
              {yearOptions.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search title, author, category..."
              className="w-full sm:w-72"
            />
          </div>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <PlaceholderBanner show={state.isFallback} />

        {state.loading && (
          <div className="py-12 text-center">
            <Spinner label="Loading published archives..." />
          </div>
        )}

        {!state.loading && state.error && (
          <Alert variant="error" title="Archive Error">
            {state.error}
          </Alert>
        )}

        {!state.loading && !state.error && state.years.length === 0 && (
          <EmptyState
            title="No published documents found"
            description="Adjust your year filter or search query, or check back after documents are published."
          />
        )}

        {!state.loading && !state.error && state.years.length > 0 && (
          <div className="space-y-10">
            {state.years.map((group) => (
              <section key={group.year}>
                <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-2.5">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-navy-800" aria-hidden="true" />
                    <h2 className="font-serif text-2xl font-bold text-navy-900">{group.year}</h2>
                  </div>
                  <Badge tone="navy">{group.documents.length} Publication(s)</Badge>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {group.documents.map((doc) => (
                    <ArticleCard key={doc._id} article={doc} />
                  ))}
                </div>
              </section>
            ))}

            <Pagination meta={state.meta} onPageChange={setPage} />
          </div>
        )}
      </div>
    </div>
  );
};
