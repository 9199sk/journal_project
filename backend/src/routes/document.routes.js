import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import * as documentController from '../controllers/document.controller.js';
import { authenticateUser, authorizeRoles } from '../middleware/authMiddleware.js';
import { uploadSinglePdf } from '../middleware/pdfUploadMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { idParamSchema } from '../validators/common.validator.js';
import {
  createDocumentSchema,
  listDocumentsQuerySchema,
  updateDocumentMetaSchema,
} from '../validators/document.validator.js';

export const publicDocumentRoutes = Router();
publicDocumentRoutes.get(
  '/published',
  validate({ query: listDocumentsQuerySchema }),
  documentController.listPublishedDocuments
);
publicDocumentRoutes.get('/published/current-issue', documentController.getPublishedCurrentIssue);
publicDocumentRoutes.get(
  '/published/archives',
  validate({ query: listDocumentsQuerySchema }),
  documentController.getPublishedArchives
);
publicDocumentRoutes.get(
  '/published/:id',
  validate({ params: idParamSchema }),
  documentController.getPublishedDocumentById
);
publicDocumentRoutes.get(
  '/published/:id/preview',
  validate({ params: idParamSchema }),
  documentController.streamPublishedDocument('inline')
);
publicDocumentRoutes.get(
  '/published/:id/download',
  validate({ params: idParamSchema }),
  documentController.streamPublishedDocument('attachment')
);

export const adminDocumentRoutes = Router();
adminDocumentRoutes.use(authenticateUser, authorizeRoles(ROLES.SUPER_ADMIN));

adminDocumentRoutes.get('/stats', documentController.getAdminStats);
adminDocumentRoutes.get(
  '/',
  validate({ query: listDocumentsQuerySchema }),
  documentController.listAdminDocuments
);
adminDocumentRoutes.post(
  '/',
  uploadSinglePdf('pdf'),
  validate({ body: createDocumentSchema }),
  documentController.uploadDocument
);
adminDocumentRoutes.patch(
  '/:id',
  validate({ params: idParamSchema, body: updateDocumentMetaSchema }),
  documentController.updateDocument
);
adminDocumentRoutes.patch(
  '/:id/publish',
  validate({ params: idParamSchema }),
  documentController.publishDocument
);
adminDocumentRoutes.patch(
  '/:id/unpublish',
  validate({ params: idParamSchema }),
  documentController.unpublishDocument
);
adminDocumentRoutes.get(
  '/:id/preview',
  validate({ params: idParamSchema }),
  documentController.streamAdminDocument('inline')
);
adminDocumentRoutes.get(
  '/:id/download',
  validate({ params: idParamSchema }),
  documentController.streamAdminDocument('attachment')
);
adminDocumentRoutes.delete(
  '/:id',
  validate({ params: idParamSchema }),
  documentController.deleteDocument
);
