import { useEffect, useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { PlaceholderBanner } from '../../components/common/PlaceholderBanner.jsx';
import { SearchBar } from '../../components/common/SearchBar.jsx';
import { MemberCard } from '../../components/journal/MemberCard.jsx';
import { Alert } from '../../components/ui/Alert.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { Spinner } from '../../components/ui/Spinner.jsx';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';
import { fetchEditorialMembers } from '../../services/public.api.js';

export const BoardDirectoryPage = ({ boardType, title, subtitle }) => {
  useDocumentMeta({
    title,
    description: `${title} directory — ${subtitle}`,
  });

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [state, setState] = useState({
    loading: true,
    items: [],
    meta: null,
    isFallback: false,
    error: null,
  });

  useEffect(() => {
    setPage(1);
  }, [boardType, search]);

  useEffect(() => {
    let active = true;
    setState((prev) => ({ ...prev, loading: true, error: null }));

    fetchEditorialMembers({ boardType, search, page, limit: 10 })
      .then((res) => {
        if (!active) return;
        setState({
          loading: false,
          items: res.items,
          meta: res.meta,
          isFallback: res.isFallback,
          error: null,
        });
      })
      .catch((err) => {
        if (!active) return;
        setState({
          loading: false,
          items: [],
          meta: null,
          isFallback: false,
          error: err.message || 'Failed to load board members.',
        });
      });

    return () => {
      active = false;
    };
  }, [boardType, search, page]);

  return (
    <div>
      <PageHeader
        title={title}
        eyebrow="Journal Governance"
        subtitle={subtitle}
        actions={
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Filter by name or affiliation..."
            className="w-full sm:w-72"
          />
        }
      />

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <PlaceholderBanner show={state.isFallback} />

        {state.loading && (
          <div className="py-12 text-center">
            <Spinner label={`Loading ${title}...`} />
          </div>
        )}

        {!state.loading && state.error && (
          <Alert variant="error" title="Unable to load directory">
            {state.error}
          </Alert>
        )}

        {!state.loading && !state.error && state.items.length === 0 && (
          <EmptyState
            title="No members found"
            description="No board members matched your current filter."
          />
        )}

        {!state.loading && !state.error && state.items.length > 0 && (
          <>
            <div className="space-y-4">
              {state.items.map((member) => (
                <MemberCard key={member._id} member={member} />
              ))}
            </div>
            <Pagination meta={state.meta} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
};
