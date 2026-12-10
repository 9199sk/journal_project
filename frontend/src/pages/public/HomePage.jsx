import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  CheckCircle2,
  FileText,
  Globe,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlaceholderBanner } from '../../components/common/PlaceholderBanner.jsx';
import { ArticleCard } from '../../components/journal/ArticleCard.jsx';
import { MemberCard } from '../../components/journal/MemberCard.jsx';
import { Alert } from '../../components/ui/Alert.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Spinner } from '../../components/ui/Spinner.jsx';
import { TEMP_JOURNAL_META } from '../../data/tempJournalData.js';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';
import {
  fetchAnnouncements,
  fetchArticles,
  fetchCurrentIssue,
  fetchEditorialMembers,
  fetchJournalContentBySlug,
} from '../../services/public.api.js';

const PUBLISHING_PILLARS = [
  {
    title: 'Double-Blind Peer Review',
    description:
      'Every manuscript undergoes anonymized evaluation by domain-qualified scholars to ensure objective assessment.',
    icon: ShieldCheck,
  },
  {
    title: 'Editorial Rigor & Ethics',
    description:
      'Adherence to strict academic integrity, conflict-of-interest disclosure, and plagiarism screening protocols.',
    icon: Award,
  },
  {
    title: 'Open Scholarly Access',
    description:
      'Published articles are openly discoverable with structured abstracts, citations, and archived issue indexing.',
    icon: Globe,
  },
  {
    title: 'Transparent Workflow',
    description:
      'Clear author guidelines, editorial governance, and reliable publication timelines.',
    icon: CheckCircle2,
  },
];

export const HomePage = () => {
  useDocumentMeta({
    title: 'Home',
    description:
      'Peer-reviewed academic journal publishing original research, policy studies, and scholarly essays.',
  });

  const [state, setState] = useState({
    loading: true,
    error: null,
    isFallback: false,
    editorDesk: null,
    about: null,
    aims: null,
    currentIssue: null,
    articles: [],
    boardPreview: [],
    announcements: [],
  });

  useEffect(() => {
    let active = true;

    const loadHomeData = async () => {
      try {
        const [deskRes, aboutRes, aimsRes, issueRes, articlesRes, boardRes, annRes] =
          await Promise.all([
            fetchJournalContentBySlug('editor-desk'),
            fetchJournalContentBySlug('about'),
            fetchJournalContentBySlug('aims-and-scope'),
            fetchCurrentIssue(),
            fetchArticles({ limit: 4 }),
            fetchEditorialMembers({ boardType: 'editorial_board', limit: 4 }),
            fetchAnnouncements({ limit: 4 }),
          ]);

        if (!active) return;

        setState({
          loading: false,
          error: null,
          isFallback:
            deskRes.isFallback ||
            aboutRes.isFallback ||
            aimsRes.isFallback ||
            issueRes.isFallback ||
            articlesRes.isFallback ||
            boardRes.isFallback ||
            annRes.isFallback,
          editorDesk: deskRes.data,
          about: aboutRes.data,
          aims: aimsRes.data,
          currentIssue: issueRes.data,
          articles: articlesRes.items,
          boardPreview: boardRes.items,
          announcements: annRes.items,
        });
      } catch (err) {
        if (!active) return;
        setState((prev) => ({
          ...prev,
          loading: false,
          error: err.message || 'Failed to load journal homepage content.',
        }));
      }
    };

    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const editorInChief =
    state.boardPreview.find((m) => /editor-in-chief/i.test(m.designation || '')) ||
    state.boardPreview[0];

  return (
    <div>
      {/* 1. Professional Journal Hero Section */}
      <section className="border-b border-slate-200 bg-navy-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="max-w-3xl">
            <Badge tone="gold" className="mb-4">
              {TEMP_JOURNAL_META.reviewModel} &bull; ISSN: {TEMP_JOURNAL_META.issn}
            </Badge>
            <h1 className="font-serif text-2xl font-bold leading-tight text-white sm:text-4xl lg:text-[40px]">
              {TEMP_JOURNAL_META.journalName}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-200 sm:text-lg">
              [DEMO] An international, peer-reviewed scholarly forum dedicated to original empirical
              research, theoretical inquiry, and evidence-based policy scholarship.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/current-issue"
                className="inline-flex items-center gap-2 rounded-md bg-amber-500 px-5 py-2.5 text-sm font-semibold text-navy-950 hover:bg-amber-400"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                Browse Current Issue
              </Link>
              <Link
                to="/archives"
                className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-5 py-2.5 text-sm font-medium text-white hover:bg-navy-800"
              >
                Explore Archives
              </Link>
              <Link
                to="/author-guidelines"
                className="inline-flex items-center gap-2 rounded-md border border-navy-700 bg-navy-800 px-5 py-2.5 text-sm font-medium text-slate-100 hover:bg-navy-700"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Author Guidelines
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Journal Introduction Strip */}
      <section className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-5 sm:px-6 md:grid-cols-4 lg:px-8">
          <div className="border-l-2 border-navy-800 pl-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Review Process
            </p>
            <p className="mt-0.5 text-xs font-semibold text-navy-900 sm:text-sm">
              {TEMP_JOURNAL_META.reviewModel}
            </p>
          </div>
          <div className="border-l-2 border-teal-700 pl-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Frequency
            </p>
            <p className="mt-0.5 text-xs font-semibold text-navy-900 sm:text-sm">
              {TEMP_JOURNAL_META.frequency}
            </p>
          </div>
          <div className="border-l-2 border-gold-500 pl-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Access Model
            </p>
            <p className="mt-0.5 text-xs font-semibold text-navy-900 sm:text-sm">
              {TEMP_JOURNAL_META.accessModel}
            </p>
          </div>
          <div className="border-l-2 border-navy-800 pl-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              ISSN Status
            </p>
            <p className="mt-0.5 text-xs font-semibold text-navy-900 sm:text-sm">
              {TEMP_JOURNAL_META.issn}
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <PlaceholderBanner show={state.isFallback} />

        {state.loading && (
          <div className="py-12 text-center">
            <Spinner label="Loading journal publication data..." size="lg" />
          </div>
        )}

        {!state.loading && state.error && (
          <Alert variant="error" title="Error loading journal data">
            {state.error}
          </Alert>
        )}

        {!state.loading && !state.error && (
          <div className="space-y-14">
            {/* From the Desk of Editor-in-Chief + Journal Details (Scholar Banner Layout) */}
            <section>
              <div className="border-b border-slate-200 pb-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                  From the Desk of Editor-in-Chief
                </p>
                <h2 className="mt-1 font-serif text-2xl font-bold text-navy-900 sm:text-3xl">
                  {TEMP_JOURNAL_META.journalName}
                </h2>
              </div>

              {editorInChief && (
                <div className="mt-5">
                  <MemberCard member={editorInChief} />
                </div>
              )}

              <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  <Card className="h-full">
                    <h3 className="font-serif text-lg font-bold text-navy-900">
                      Editorial Welcome
                    </h3>
                    <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-700 sm:text-base">
                      {state.editorDesk?.content}
                    </p>
                  </Card>
                </div>

                <div>
                  <Card className="h-full border-l-4 border-l-navy-800 bg-slate-50/70">
                    <h3 className="font-serif text-lg font-bold text-navy-900">Journal Details</h3>
                    <dl className="mt-4 space-y-2.5 text-sm">
                      <div>
                        <dt className="font-semibold text-navy-900">Full Name:</dt>
                        <dd className="text-slate-700">{TEMP_JOURNAL_META.journalName}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-navy-900">ISSN:</dt>
                        <dd className="text-slate-700">{TEMP_JOURNAL_META.issn}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-navy-900">Frequency:</dt>
                        <dd className="text-slate-700">{TEMP_JOURNAL_META.frequency}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-navy-900">Peer Review:</dt>
                        <dd className="text-slate-700">{TEMP_JOURNAL_META.reviewModel}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-navy-900">Language:</dt>
                        <dd className="text-slate-700">{TEMP_JOURNAL_META.language}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-navy-900">Publisher:</dt>
                        <dd className="text-slate-700">{TEMP_JOURNAL_META.publisherName}</dd>
                      </div>
                    </dl>
                  </Card>
                </div>
              </div>
            </section>

            {/* 3. About the Journal & 4. Aims and Scope */}
            <section className="grid gap-6 lg:grid-cols-2">
              <Card>
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                  Journal Overview
                </p>
                <h2 className="mt-1 font-serif text-2xl font-bold text-navy-900">
                  {state.about?.title || 'About the Journal'}
                </h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                  {state.about?.content}
                </p>
                <Link
                  to="/about"
                  className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:text-teal-800"
                >
                  Read full journal profile <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Card>

              <Card>
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                  Scholarly Focus
                </p>
                <h2 className="mt-1 font-serif text-2xl font-bold text-navy-900">
                  {state.aims?.title || 'Aims and Scope'}
                </h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                  {state.aims?.content}
                </p>
                <Link
                  to="/aims-and-scope"
                  className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:text-teal-800"
                >
                  Explore full aims &amp; scope{' '}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Card>
            </section>

            {/* 5. Current Issue & 8. Announcements */}
            <section className="grid gap-8 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <div className="mb-4 flex items-end justify-between border-b border-slate-200 pb-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                      Latest Volume
                    </p>
                    <h2 className="font-serif text-2xl font-bold text-navy-900">Current Issue</h2>
                  </div>
                  <Link
                    to="/current-issue"
                    className="text-sm font-semibold text-navy-800 hover:text-teal-700"
                  >
                    Full Table of Contents &rarr;
                  </Link>
                </div>

                {state.currentIssue?.issue && (
                  <Card className="bg-navy-50/40">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge tone="navy">
                        Volume {state.currentIssue.issue.volume}, Issue{' '}
                        {state.currentIssue.issue.issueNumber} (
                        {state.currentIssue.issue.publicationYear})
                      </Badge>
                      <span className="text-xs text-slate-500">
                        {state.currentIssue.articles?.length || 0} Published Document(s)
                      </span>
                    </div>
                    <h3 className="mt-2 font-serif text-xl font-bold text-navy-900">
                      {state.currentIssue.issue.title}
                    </h3>

                    <div className="mt-4 divide-y divide-slate-200 rounded border border-slate-200 bg-white">
                      {(state.currentIssue.articles || []).map((art) => (
                        <div key={art._id} className="p-4">
                          <Link
                            to={`/articles/${art._id}`}
                            className="font-serif text-base font-bold text-navy-900 hover:text-teal-800 hover:underline"
                          >
                            {art.title}
                          </Link>
                          <p className="mt-1 text-xs text-slate-600">
                            {art.authorName || (art.authors || []).map((a) => a.name).join(', ')}
                            {art.category ? ` • ${art.category}` : ''}
                          </p>
                        </div>
                      ))}
                    </div>
                  </Card>
                )}
              </div>

              <div>
                <div className="mb-4 flex items-end justify-between border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-gold-600" aria-hidden="true" />
                    <h2 className="font-serif text-xl font-bold text-navy-900">Announcements</h2>
                  </div>
                </div>
                <div className="space-y-3">
                  {state.announcements.map((ann) => (
                    <Card key={ann._id} padding="p-4">
                      <div className="flex items-center justify-between gap-2">
                        <Badge tone={ann.isPinned ? 'gold' : 'neutral'}>
                          {String(ann.category || 'news').replace(/_/g, ' ')}
                        </Badge>
                        {ann.publishedAt && (
                          <span className="text-[11px] text-slate-500">
                            {new Date(ann.publishedAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2 font-serif text-sm font-bold text-navy-900">
                        {ann.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {ann.summary || ann.content}
                      </p>
                    </Card>
                  ))}
                </div>
              </div>
            </section>

            {/* 6. Latest Published Articles */}
            <section>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                    Recent Scholarship
                  </p>
                  <h2 className="font-serif text-2xl font-bold text-navy-900">
                    Latest Published Articles
                  </h2>
                </div>
                <Link
                  to="/archives"
                  className="text-sm font-semibold text-navy-800 hover:text-teal-700"
                >
                  Search All Archives &rarr;
                </Link>
              </div>
              <div className="grid gap-5 md:grid-cols-2">
                {state.articles.map((article) => (
                  <ArticleCard key={article._id} article={article} />
                ))}
              </div>
            </section>

            {/* 7. Editorial Board Preview */}
            <section>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-navy-800" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                      Academic Governance
                    </p>
                    <h2 className="font-serif text-2xl font-bold text-navy-900">
                      Editorial Board Preview
                    </h2>
                  </div>
                </div>
                <Link
                  to="/editorial-board"
                  className="text-sm font-semibold text-navy-800 hover:text-teal-700"
                >
                  View Complete Editorial Board &rarr;
                </Link>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                {state.boardPreview.slice(0, 4).map((member) => (
                  <MemberCard key={member._id} member={member} compact />
                ))}
              </div>
            </section>

            {/* 9. Why Publish With Us */}
            <section className="rounded-md border border-slate-200 bg-slate-50 p-6 sm:p-8">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                  Editorial Commitment
                </p>
                <h2 className="mt-1 font-serif text-2xl font-bold text-navy-900">
                  Why Publish With Us
                </h2>
              </div>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {PUBLISHING_PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.title}
                      className="rounded-md border border-slate-200 bg-white p-5"
                    >
                      <div className="mb-3 inline-flex rounded border border-navy-100 bg-navy-50 p-2 text-navy-800">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <h3 className="font-serif text-sm font-bold text-navy-900">
                        {pillar.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        {pillar.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 10. Submission Call to Action */}
            <section className="rounded-md border border-navy-800 bg-navy-900 px-6 py-10 text-white sm:px-10">
              <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-200">
                    Guidelines &amp; Enquiries
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-bold text-white">
                    Prepare Your Research for Publication
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    Review our Author Guidelines and Publication Ethics, or preview the upcoming
                    submission workflow in Demo Mode.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/author-guidelines"
                    className="rounded-md bg-amber-500 px-5 py-2.5 text-sm font-semibold text-navy-950 hover:bg-amber-400"
                  >
                    Read Author Guidelines
                  </Link>
                  <Link
                    to="/demo/author"
                    className="rounded-md border border-slate-400 px-5 py-2.5 text-sm font-medium text-white hover:bg-navy-800"
                  >
                    Preview Author Portal (Demo Mode)
                  </Link>
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
