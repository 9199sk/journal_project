import { ChevronDown } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { PlaceholderBanner } from '../../components/common/PlaceholderBanner.jsx';
import { SearchBar } from '../../components/common/SearchBar.jsx';
import { Alert } from '../../components/ui/Alert.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Spinner } from '../../components/ui/Spinner.jsx';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';
import { fetchFaqs } from '../../services/public.api.js';

export const FaqPage = () => {
  useDocumentMeta({
    title: 'Frequently Asked Questions',
    description: 'Answers to common questions about manuscript submission, peer review, and publication.',
  });

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [openId, setOpenId] = useState(null);
  const [state, setState] = useState({
    loading: true,
    items: [],
    isFallback: false,
    error: null,
  });

  useEffect(() => {
    let active = true;
    setState((prev) => ({ ...prev, loading: true, error: null }));

    fetchFaqs({ search, category: selectedCategory })
      .then((res) => {
        if (!active) return;
        setState({ loading: false, items: res.items, isFallback: res.isFallback, error: null });
        if (res.items.length > 0 && !openId) {
          setOpenId(res.items[0]._id);
        }
      })
      .catch((err) => {
        if (!active) return;
        setState({
          loading: false,
          items: [],
          isFallback: false,
          error: err.message || 'Unable to load FAQs.',
        });
      });

    return () => {
      active = false;
    };
  }, [search, selectedCategory]);

  const categories = useMemo(() => {
    const unique = new Set(state.items.map((item) => item.category).filter(Boolean));
    return Array.from(unique);
  }, [state.items]);

  return (
    <div>
      <PageHeader
        title="Frequently Asked Questions"
        eyebrow="Help & Guidance"
        subtitle="Common questions regarding submissions, double-blind peer review, and open access."
        actions={
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search questions..."
            className="w-full sm:w-72"
          />
        }
      />

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <PlaceholderBanner show={state.isFallback} />

        {categories.length > 1 && (
          <div className="mb-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('')}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium ${
                selectedCategory === ''
                  ? 'border-navy-900 bg-navy-900 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-md border px-3 py-1.5 text-xs font-medium ${
                  selectedCategory === cat
                    ? 'border-navy-900 bg-navy-900 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {state.loading && (
          <div className="py-12 text-center">
            <Spinner label="Loading FAQs..." />
          </div>
        )}

        {!state.loading && state.error && (
          <Alert variant="error" title="Error loading FAQs">
            {state.error}
          </Alert>
        )}

        {!state.loading && !state.error && state.items.length === 0 && (
          <EmptyState
            title="No FAQs found"
            description="Try a different keyword or clear the category filter."
          />
        )}

        {!state.loading && !state.error && state.items.length > 0 && (
          <div className="divide-y divide-slate-200 rounded-md border border-slate-200 bg-white">
            {state.items.map((faq) => {
              const isOpen = openId === faq._id;
              return (
                <div key={faq._id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : faq._id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-50"
                  >
                    <div>
                      {faq.category && (
                        <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-teal-700">
                          {faq.category}
                        </span>
                      )}
                      <span className="font-serif text-base font-bold text-navy-900">
                        {faq.question}
                      </span>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-4 text-sm leading-relaxed text-slate-700">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
