import { ArrowRight, BookOpen, Calendar, FileDown, Tag, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getPublishedDocumentUrl } from '../../services/public.api.js';
import { Badge } from '../ui/Badge.jsx';

export const ArticleCard = ({ article }) => {
  const issue = article.journalIssue;
  const authorDisplay =
    article.authorName || (article.authors || []).map((a) => a.name).join(', ');
  const year = article.publicationYear || issue?.publicationYear;
  const volume = article.volume ?? issue?.volume;
  const issueNumber = article.issueNumber ?? issue?.issueNumber;
  const isRealDocument = Boolean(article.file?.filename);

  const publishedDate = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : null;

  return (
    <article className="rounded-md border border-slate-200 bg-white p-5 transition-colors hover:border-navy-700/40">
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        {year && (
          <Badge tone="navy">
            {volume && issueNumber
              ? `Vol. ${volume}, Issue ${issueNumber} (${year})`
              : `Published ${year}`}
          </Badge>
        )}
        {article.category && <Badge tone="teal">{article.category}</Badge>}
        {article.isCurrentIssue && <Badge tone="gold">Current Issue</Badge>}
        {article.pageStart && article.pageEnd && (
          <span>
            pp. {article.pageStart}&ndash;{article.pageEnd}
          </span>
        )}
        {publishedDate && (
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            {publishedDate}
          </span>
        )}
      </div>

      <h3 className="mt-2.5 font-serif text-lg font-bold leading-snug text-navy-900">
        <Link to={`/articles/${article._id}`} className="hover:text-teal-800 hover:underline">
          {article.title}
        </Link>
      </h3>

      {authorDisplay && (
        <p className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
          <User className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          <span>{authorDisplay}</span>
        </p>
      )}

      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">{article.abstract}</p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(article.keywords || []).slice(0, 3).map((kw) => (
            <span
              key={kw}
              className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
            >
              <Tag className="h-2.5 w-2.5" aria-hidden="true" />
              {kw}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-4">
          {isRealDocument && (
            <a
              href={getPublishedDocumentUrl(article._id, 'download')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-navy-800 hover:text-navy-950"
            >
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>PDF</span>
            </a>
          )}
          <Link
            to={`/articles/${article._id}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>View Details</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
};
