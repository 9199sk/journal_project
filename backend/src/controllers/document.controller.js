import { HTTP_STATUS } from '../constants/httpStatus.js';
import * as documentService from '../services/document.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Admin endpoints
export const uploadDocument = asyncHandler(async (req, res) => {
  const doc = await documentService.createDocument(req.body, req.file, req.user, req.ip || '');
  return sendSuccess(res, {
    statusCode: HTTP_STATUS.CREATED,
    message: 'Document uploaded successfully.',
    data: doc,
  });
});

export const listAdminDocuments = asyncHandler(async (req, res) => {
  const result = await documentService.listAdminDocuments(req.query);
  return sendSuccess(res, {
    message: 'Documents retrieved.',
    data: result.items,
    meta: result.meta,
  });
});

export const getAdminStats = asyncHandler(async (_req, res) => {
  const stats = await documentService.getAdminDocumentStats();
  return sendSuccess(res, {
    message: 'Dashboard statistics retrieved.',
    data: stats,
  });
});

export const publishDocument = asyncHandler(async (req, res) => {
  const doc = await documentService.setDocumentPublishState(
    req.params.id,
    true,
    req.user,
    req.ip || ''
  );
  return sendSuccess(res, {
    message: 'Document published.',
    data: doc,
  });
});

export const unpublishDocument = asyncHandler(async (req, res) => {
  const doc = await documentService.setDocumentPublishState(
    req.params.id,
    false,
    req.user,
    req.ip || ''
  );
  return sendSuccess(res, {
    message: 'Document unpublished.',
    data: doc,
  });
});

export const updateDocument = asyncHandler(async (req, res) => {
  const doc = await documentService.updateDocumentMetadata(req.params.id, req.body);
  return sendSuccess(res, {
    message: 'Document updated.',
    data: doc,
  });
});

export const deleteDocument = asyncHandler(async (req, res) => {
  await documentService.deleteDocument(req.params.id, req.user, req.ip || '');
  return sendSuccess(res, {
    message: 'Document deleted successfully.',
  });
});

export const streamAdminDocument = (disposition = 'inline') =>
  asyncHandler(async (req, res) => {
    const { storagePath, originalName } = await documentService.getDocumentFileForStream(
      req.params.id,
      { requirePublished: false, incrementDownload: false }
    );
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `${disposition}; filename="${originalName.replace(/"/g, '')}"`
    );
    return res.sendFile(storagePath);
  });

// Public endpoints (strictly published documents only)
export const listPublishedDocuments = asyncHandler(async (req, res) => {
  const result = await documentService.listPublishedDocuments(req.query);
  return sendSuccess(res, {
    message: 'Published documents retrieved.',
    data: result.items,
    meta: result.meta,
  });
});

export const getPublishedCurrentIssue = asyncHandler(async (_req, res) => {
  const items = await documentService.listPublishedCurrentIssue();
  return sendSuccess(res, {
    message: 'Current issue documents retrieved.',
    data: items,
  });
});

export const getPublishedArchives = asyncHandler(async (req, res) => {
  const result = await documentService.listPublishedArchivesGroupedByYear(req.query);
  return sendSuccess(res, {
    message: 'Published archives retrieved.',
    data: result.years,
    meta: result.meta,
  });
});

export const getPublishedDocumentById = asyncHandler(async (req, res) => {
  const doc = await documentService.getPublishedDocumentById(req.params.id);
  return sendSuccess(res, {
    message: 'Published document retrieved.',
    data: doc,
  });
});

export const streamPublishedDocument = (disposition = 'inline') =>
  asyncHandler(async (req, res) => {
    const { storagePath, originalName } = await documentService.getDocumentFileForStream(
      req.params.id,
      { requirePublished: true, incrementDownload: disposition === 'attachment' }
    );
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `${disposition}; filename="${originalName.replace(/"/g, '')}"`
    );
    return res.sendFile(storagePath);
  });
