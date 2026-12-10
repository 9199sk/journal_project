import { HTTP_STATUS } from '../constants/httpStatus.js';
import { MANUSCRIPT_STATUS } from '../constants/manuscriptStates.js';
import { Article } from '../models/Article.js';
import { JournalIssue } from '../models/JournalIssue.js';
import { Manuscript } from '../models/Manuscript.js';
import { AppError } from '../utils/AppError.js';
import { paginateQuery } from '../utils/queryBuilder.js';
import { withTransaction } from '../utils/transaction.js';
import { recordAuditLog } from './audit.service.js';
import { createNotification } from './notification.service.js';

export const createIssue = async (payload) => {
  if (payload.isCurrentIssue) {
    return withTransaction(async (session) => {
      await JournalIssue.updateMany({ isCurrentIssue: true }, { isCurrentIssue: false }, { session });
      const issue = new JournalIssue(payload);
      await issue.save({ session });
      return issue;
    });
  }
  return JournalIssue.create(payload);
};

export const listIssues = (query = {}) => {
  const filter = {};
  if (query.status) filter.status = query.status;
  if (query.publicationYear) filter.publicationYear = Number(query.publicationYear);

  return paginateQuery(JournalIssue, {
    filter,
    search: query.search,
    searchFields: ['title'],
    page: query.page,
    limit: query.limit,
    sort: query.sort || '-publicationYear',
    allowedSortFields: ['publicationYear', 'volume', 'issueNumber', 'createdAt'],
  });
};

export const getCurrentIssueWithArticles = async () => {
  const issue = await JournalIssue.findOne({ isCurrentIssue: true, status: 'published' });
  if (!issue) {
    throw new AppError('No current published issue is configured.', HTTP_STATUS.NOT_FOUND);
  }

  const articles = await Article.find({ journalIssue: issue._id }).sort({ pageStart: 1, publishedAt: 1 });
  return { issue, articles };
};

export const updateIssue = async (id, payload) => {
  return withTransaction(async (session) => {
    if (payload.isCurrentIssue === true) {
      await JournalIssue.updateMany(
        { _id: { $ne: id }, isCurrentIssue: true },
        { isCurrentIssue: false },
        { session }
      );
    }

    const updated = await JournalIssue.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
      session,
    });

    if (!updated) {
      throw new AppError('Journal issue not found.', HTTP_STATUS.NOT_FOUND);
    }

    return updated;
  });
};

export const publishArticle = async (payload, ipAddress = '') => {
  return withTransaction(async (session) => {
    const issue = await JournalIssue.findById(payload.journalIssue).session(session);
    if (!issue) {
      throw new AppError('Target journal issue not found.', HTTP_STATUS.NOT_FOUND);
    }

    let linkedManuscript = null;
    if (payload.manuscript) {
      linkedManuscript = await Manuscript.findById(payload.manuscript).session(session);
      if (!linkedManuscript) {
        throw new AppError('Linked manuscript not found.', HTTP_STATUS.NOT_FOUND);
      }

      const publishableStatuses = [MANUSCRIPT_STATUS.ACCEPTED, MANUSCRIPT_STATUS.IN_PRODUCTION];
      if (!publishableStatuses.includes(linkedManuscript.status)) {
        throw new AppError(
          `Manuscript must be accepted or in_production before publishing (current: ${linkedManuscript.status}).`,
          HTTP_STATUS.CONFLICT
        );
      }

      linkedManuscript.status = MANUSCRIPT_STATUS.PUBLISHED;
      await linkedManuscript.save({ session });
    }

    const article = new Article({
      manuscript: payload.manuscript || null,
      journalIssue: issue._id,
      title: payload.title,
      abstract: payload.abstract,
      authors: payload.authors,
      keywords: payload.keywords || [],
      DOI: payload.DOI || undefined,
      PDF: payload.PDF,
      pageStart: payload.pageStart,
      pageEnd: payload.pageEnd,
      publishedAt: new Date(),
    });

    await article.save({ session });

    if (linkedManuscript) {
      await createNotification(
        {
          recipient: linkedManuscript.correspondingAuthor,
          type: 'article_published',
          title: `Article published: ${linkedManuscript.manuscriptId}`,
          message: `Your article "${article.title}" has been published in Vol. ${issue.volume}, Issue ${issue.issueNumber}.`,
          relatedManuscript: linkedManuscript._id,
        },
        session
      );
    }

    await recordAuditLog(
      {
        actor: payload.actorId || null,
        actorRole: 'super_admin',
        action: 'ARTICLE_PUBLISHED',
        entityType: 'Article',
        entityId: article._id,
        details: { issueId: issue._id, manuscriptId: linkedManuscript?.manuscriptId || null },
        ipAddress,
      },
      session
    );

    return article;
  });
};

export const listArticles = (query = {}) => {
  const filter = {};
  if (query.journalIssue) filter.journalIssue = query.journalIssue;

  return paginateQuery(Article, {
    filter,
    search: query.search,
    searchFields: ['title', 'abstract', 'keywords'],
    page: query.page,
    limit: query.limit,
    sort: query.sort || '-publishedAt',
    allowedSortFields: ['publishedAt', 'title', 'viewCount', 'downloadCount'],
    populate: { path: 'journalIssue', select: 'volume issueNumber publicationYear title' },
  });
};

export const getArticleById = async (id) => {
  const article = await Article.findById(id).populate(
    'journalIssue',
    'volume issueNumber publicationYear title publicationDate'
  );
  if (!article) {
    throw new AppError('Article not found.', HTTP_STATUS.NOT_FOUND);
  }
  return article;
};
