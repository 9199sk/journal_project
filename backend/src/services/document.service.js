import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { Document } from '../models/Document.js';
import { AppError } from '../utils/AppError.js';
import { paginateQuery } from '../utils/queryBuilder.js';
import { recordAuditLog } from './audit.service.js';

export const getDocumentStorageDir = () =>
  process.env.UPLOAD_DIR
    ? path.resolve(process.env.UPLOAD_DIR)
    : path.resolve(process.cwd(), 'storage', 'documents');

const sanitizeFileName = (name) =>
  path
    .basename(name || 'document.pdf')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(0, 120);

export const createDocument = async (payload, file, actor, ipAddress = '') => {
  const storageDir = getDocumentStorageDir();
  await fs.mkdir(storageDir, { recursive: true });

  const safeOriginal = sanitizeFileName(file.originalname);
  const storedFilename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}-${safeOriginal}`;
  const storagePath = path.join(storageDir, storedFilename);

  await fs.writeFile(storagePath, file.buffer);

  try {
    const doc = await Document.create({
      title: payload.title,
      abstract: payload.abstract,
      authorName: payload.authorName,
      publicationYear: payload.publicationYear,
      category: payload.category,
      volume: payload.volume ?? null,
      issueNumber: payload.issueNumber ?? null,
      isCurrentIssue: Boolean(payload.isCurrentIssue),
      isPublished: Boolean(payload.isPublished),
      publishedAt: payload.isPublished ? new Date() : null,
      uploadedBy: actor._id,
      file: {
        filename: storedFilename,
        originalName: file.originalname,
        mimeType: 'application/pdf',
        sizeBytes: file.size,
        storagePath,
      },
    });

    await recordAuditLog({
      actor: actor._id,
      actorRole: actor.role,
      action: 'DOCUMENT_UPLOADED',
      entityType: 'Document',
      entityId: doc._id,
      details: { title: doc.title, isPublished: doc.isPublished },
      ipAddress,
    });

    return doc;
  } catch (err) {
    await fs.unlink(storagePath).catch(() => {});
    throw err;
  }
};

export const listAdminDocuments = (query = {}) => {
  const filter = {};
  if (query.category) filter.category = query.category;
  if (query.publicationYear) filter.publicationYear = Number(query.publicationYear);
  if (query.isPublished !== undefined) filter.isPublished = query.isPublished === 'true';
  if (query.isCurrentIssue !== undefined) filter.isCurrentIssue = query.isCurrentIssue === 'true';

  return paginateQuery(Document, {
    filter,
    search: query.search,
    searchFields: ['title', 'abstract', 'authorName', 'category'],
    page: query.page,
    limit: query.limit,
    sort: query.sort || '-createdAt',
    allowedSortFields: ['createdAt', 'publishedAt', 'publicationYear', 'title', 'downloadCount'],
  });
};

export const getAdminDocumentStats = async () => {
  const [totalDocuments, publishedDocuments, currentIssueDocuments, downloadsAgg] =
    await Promise.all([
      Document.countDocuments(),
      Document.countDocuments({ isPublished: true }),
      Document.countDocuments({ isPublished: true, isCurrentIssue: true }),
      Document.aggregate([{ $group: { _id: null, totalDownloads: { $sum: '$downloadCount' } } }]),
    ]);

  return {
    totalDocuments,
    publishedDocuments,
    unpublishedDocuments: totalDocuments - publishedDocuments,
    currentIssueDocuments,
    totalDownloads: downloadsAgg[0]?.totalDownloads || 0,
  };
};

export const setDocumentPublishState = async (id, isPublished, actor, ipAddress = '') => {
  const doc = await Document.findById(id);
  if (!doc) {
    throw new AppError('Document not found.', HTTP_STATUS.NOT_FOUND);
  }

  doc.isPublished = isPublished;
  doc.publishedAt = isPublished ? doc.publishedAt || new Date() : null;
  await doc.save();

  await recordAuditLog({
    actor: actor._id,
    actorRole: actor.role,
    action: isPublished ? 'DOCUMENT_PUBLISHED' : 'DOCUMENT_UNPUBLISHED',
    entityType: 'Document',
    entityId: doc._id,
    details: { title: doc.title },
    ipAddress,
  });

  return doc;
};

export const updateDocumentMetadata = async (id, payload) => {
  const updated = await Document.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });
  if (!updated) {
    throw new AppError('Document not found.', HTTP_STATUS.NOT_FOUND);
  }
  return updated;
};

export const deleteDocument = async (id, actor, ipAddress = '') => {
  const doc = await Document.findById(id).select('+file.storagePath');
  if (!doc) {
    throw new AppError('Document not found.', HTTP_STATUS.NOT_FOUND);
  }

  const filePath = doc.file?.storagePath;
  await Document.findByIdAndDelete(id);

  if (filePath) {
    await fs.unlink(filePath).catch(() => {});
  }

  await recordAuditLog({
    actor: actor._id,
    actorRole: actor.role,
    action: 'DOCUMENT_DELETED',
    entityType: 'Document',
    entityId: doc._id,
    details: { title: doc.title },
    ipAddress,
  });
};

export const getDocumentFileForStream = async (id, { requirePublished = true, incrementDownload = false } = {}) => {
  const doc = await Document.findById(id).select('+file.storagePath');
  if (!doc) {
    throw new AppError('Document not found.', HTTP_STATUS.NOT_FOUND);
  }
  if (requirePublished && !doc.isPublished) {
    throw new AppError('Document is not publicly available.', HTTP_STATUS.NOT_FOUND);
  }

  const filePath = doc.file?.storagePath;
  if (!filePath) {
    throw new AppError('Document PDF file is missing.', HTTP_STATUS.NOT_FOUND);
  }

  try {
    await fs.access(filePath);
  } catch {
    throw new AppError('Stored PDF file could not be located on disk.', HTTP_STATUS.NOT_FOUND);
  }

  if (incrementDownload) {
    await Document.updateOne({ _id: doc._id }, { $inc: { downloadCount: 1 } });
  }

  return {
    storagePath: filePath,
    originalName: doc.file.originalName || `${doc.title}.pdf`,
  };
};

// Public queries (strictly isPublished: true)
export const listPublishedDocuments = (query = {}) => {
  const filter = { isPublished: true };
  if (query.category) filter.category = query.category;
  if (query.publicationYear) filter.publicationYear = Number(query.publicationYear);
  if (query.isCurrentIssue === 'true') filter.isCurrentIssue = true;

  return paginateQuery(Document, {
    filter,
    search: query.search,
    searchFields: ['title', 'abstract', 'authorName', 'category'],
    page: query.page,
    limit: query.limit,
    sort: query.sort || '-publishedAt',
    allowedSortFields: ['publishedAt', 'publicationYear', 'title', 'downloadCount'],
  });
};

export const listPublishedCurrentIssue = async () => {
  const items = await Document.find({ isPublished: true, isCurrentIssue: true })
    .sort({ publishedAt: -1, createdAt: -1 })
    .limit(50);

  return items;
};

export const listPublishedArchivesGroupedByYear = async (query = {}) => {
  const filter = { isPublished: true };
  if (query.category) filter.category = query.category;
  if (query.publicationYear) filter.publicationYear = Number(query.publicationYear);

  const result = await paginateQuery(Document, {
    filter,
    search: query.search,
    searchFields: ['title', 'abstract', 'authorName', 'category'],
    page: query.page || 1,
    limit: query.limit || 20,
    sort: '-publicationYear',
    allowedSortFields: ['publicationYear', 'publishedAt', 'title'],
  });

  const groupedByYear = result.items.reduce((acc, doc) => {
    const yearKey = String(doc.publicationYear);
    if (!acc[yearKey]) acc[yearKey] = [];
    acc[yearKey].push(doc);
    return acc;
  }, {});

  const years = Object.keys(groupedByYear)
    .sort((a, b) => Number(b) - Number(a))
    .map((year) => ({
      year: Number(year),
      documents: groupedByYear[year],
    }));

  return {
    years,
    items: result.items,
    meta: result.meta,
  };
};

export const getPublishedDocumentById = async (id) => {
  const doc = await Document.findOne({ _id: id, isPublished: true });
  if (!doc) {
    throw new AppError('Published document not found.', HTTP_STATUS.NOT_FOUND);
  }
  return doc;
};
