import { ArrowLeft, Check, Copy, Eye, FileDown, Tag, Users, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PlaceholderBanner } from '../../components/common/PlaceholderBanner.jsx';
import { Alert } from '../../components/ui/Alert.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Spinner } from '../../components/ui/Spinner.jsx';
import { TEMP_JOURNAL_META } from '../../data/tempJournalData.js';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';
import { fetchArticleById, getPublishedDocumentUrl } from '../../services/public.api.js';

export const ArticleDetailsPage = () => {
  const { id } = useParams();
  const [state, setState] = useState({
    loading: true,
    article: null,
    isFallback: false,
    error: null,
  });
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const article = state.article;
  const isRealDocument = Boolean(article?.file?.filename);

  const authorList = article?.authors?.length
    ? article.authors
    : article?.authorName
      ? [{ name: article.authorName, affiliation: '' }]
      : [];

  const year = article?.publicationYear || article?.journalIssue?.publicationYear;
  const volume = article?.volume ?? article?.journalIssue?.volume;
  const issueNumber = article?.issueNumber ?? article?.journalIssue?.issueNumber;

  useDocumentMeta({
    title: article?.title || 'Article Details',
    description: article?.abstract?.slice(0, 160) || 'Published academic research document.',
    metaTags: article
      ? [
          { name: 'citation_title', content: article.title },
          { name: 'citation_journal_title', content: TEMP_JOURNAL_META.journalName },
          ...authorList.map((a) => ({ name: 'citation_author', content: a.name })),
          ...(year ? [{ name: 'citation_publication_date', content: String(year) }] : []),
        ]
      : [],
  });

  useEffect(() => {
    let active = true;
    setState({ loading: true, article: null, isFallback: false, error: null });

    fetchArticleById(id)
      .then((res) => {
        if (!active) return;
        setState({ loading: false, article: res.data, isFallback: res.isFallback, error: null });
      })
      .catch((err) => {
        if (!active) return;
        setState({
          loading: false,
          article: null,
          isFallback: false,
          error: err.message || 'Unable to load published document.',
        });
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleCopyCitation = async () => {
    if (!article) return;
    const authorsStr = authorList.map((a) => a.name).join(', ');
    const issueInfo = volume && issueNumber ? `, Vol. ${volume}, Issue ${issueNumber}` : '';
    const citation = `${authorsStr} (${year || new Date().getFullYear()}). "${article.title}." ${TEMP_JOURNAL_META.journalName}${issueInfo}.`;

    await navigator.clipboard.writeText(citation);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          to="/archives"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-navy-800 hover:text-teal-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Archives
        </Link>
      </div>

      <PlaceholderBanner show={state.isFallback} />

      {state.loading && (
        <div className="py-12 text-center">
          <Spinner label="Loading document details..." />
        </div>
      )}

      {!state.loading && state.error && (
        <Alert variant="error" title="Document Unavailable">
          {state.error}
        </Alert>
      )}

      {!state.loading && article && (
        <div className="space-y-6">
          <Card>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {year && (
                <Badge tone="navy">
                  {volume && issueNumber
                    ? `Volume ${volume}, Issue ${issueNumber} (${year})`
                    : `Publication Year: ${year}`}
                </Badge>
              )}
              {article.category && <Badge tone="teal">{article.category}</Badge>}
              {article.isCurrentIssue && <Badge tone="gold">Current Issue</Badge>}
              {typeof article.downloadCount === 'number' && (
                <Badge tone="neutral">{article.downloadCount} Download(s)</Badge>
              )}
            </div>

            <h1 className="mt-4 font-serif text-2xl font-bold leading-snug text-navy-900 sm:text-3xl">
              {article.title}
            </h1>

            <div className="mt-5 space-y-2 border-y border-slate-100 py-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Author(s)</span>
              </div>
              <ul className="space-y-1.5 text-sm text-slate-700">
                {authorList.map((author, idx) => (
                  <li key={`${author.name}-${idx}`}>
                    <span className="font-semibold text-navy-900">{author.name}</span>
                    {author.affiliation && (
                      <span className="text-slate-600"> &mdash; {author.affiliation}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5">
              <h2 className="font-serif text-lg font-bold text-navy-900">Abstract / Description</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-7 text-slate-700 sm:text-base">
                {article.abstract}
              </p>
            </div>

            {article.keywords?.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <Tag className="h-4 w-4 text-slate-400" aria-hidden="true" />
                {article.keywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-5">
              {isRealDocument ? (
                <>
                  <a
                    href={getPublishedDocumentUrl(article._id, 'download')}
                    className="inline-flex items-center gap-2 rounded-md bg-navy-900 px-4 py-2 text-sm font-medium text-white hover:bg-navy-800"
                  >
                    <FileDown className="h-4 w-4" aria-hidden="true" />
                    Download Full Text (PDF)
                  </a>
                  <Button variant="secondary" onClick={() => setShowPreview((p) => !p)}>
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    {showPreview ? 'Hide PDF Preview' : 'Preview PDF'}
                  </Button>
                </>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <FileDown className="h-4 w-4" aria-hidden="true" />
                  Sample development preview — PDF downloads activate for administrator-published
                  documents.
                </span>
              )}

              <Button variant="secondary" onClick={handleCopyCitation}>
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-teal-700" aria-hidden="true" />
                    Citation Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy Citation
                  </>
                )}
              </Button>
            </div>
          </Card>

          {showPreview && isRealDocument && (
            <Card padding="p-4">
              <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2">
                <h2 className="font-sans text-sm font-semibold text-navy-900">PDF Preview</h2>
                <button
                  type="button"
                  onClick={() => setShowPreview(false)}
                  aria-label="Close PDF preview"
                  className="rounded p-1 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <iframe
                title={`Preview: ${article.title}`}
                src={getPublishedDocumentUrl(article._id, 'preview')}
                className="h-[650px] w-full rounded border border-slate-200"
              />
            </Card>
          )}
        </div>
      )}
    </div>
  );
};
