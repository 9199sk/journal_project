import { Router } from 'express';
import { z } from 'zod';
import { ROLES } from '../constants/roles.js';
import * as contentController from '../controllers/content.controller.js';
import { authenticateUser, authorizeRoles } from '../middleware/authMiddleware.js';
import { apiRateLimiter } from '../middleware/rateLimitMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { idParamSchema } from '../validators/common.validator.js';
import {
  createAnnouncementSchema,
  createEditorialMemberSchema,
  createEnquirySchema,
  createFaqSchema,
  createJournalContentSchema,
  listAnnouncementQuerySchema,
  listEditorialMembersQuerySchema,
  listEnquiryQuerySchema,
  listFaqQuerySchema,
  listJournalContentQuerySchema,
  updateAnnouncementSchema,
  updateEditorialMemberSchema,
  updateEnquirySchema,
  updateFaqSchema,
  updateJournalContentSchema,
} from '../validators/content.validator.js';

export const journalContentRoutes = Router();
journalContentRoutes.get(
  '/',
  validate({ query: listJournalContentQuerySchema }),
  contentController.listJournalContents
);
journalContentRoutes.get(
  '/:slug',
  validate({ params: z.object({ slug: z.string().trim().min(1) }) }),
  contentController.getJournalContentBySlug
);
journalContentRoutes.post(
  '/',
  authenticateUser,
  authorizeRoles(ROLES.SUPER_ADMIN),
  validate({ body: createJournalContentSchema }),
  contentController.createJournalContent
);
journalContentRoutes.patch(
  '/:id',
  authenticateUser,
  authorizeRoles(ROLES.SUPER_ADMIN),
  validate({ params: idParamSchema, body: updateJournalContentSchema }),
  contentController.updateJournalContent
);
journalContentRoutes.delete(
  '/:id',
  authenticateUser,
  authorizeRoles(ROLES.SUPER_ADMIN),
  validate({ params: idParamSchema }),
  contentController.deleteJournalContent
);

export const editorialMemberRoutes = Router();
editorialMemberRoutes.get(
  '/',
  validate({ query: listEditorialMembersQuerySchema }),
  contentController.listEditorialMembers
);
editorialMemberRoutes.post(
  '/',
  authenticateUser,
  authorizeRoles(ROLES.SUPER_ADMIN),
  validate({ body: createEditorialMemberSchema }),
  contentController.createEditorialMember
);
editorialMemberRoutes.patch(
  '/:id',
  authenticateUser,
  authorizeRoles(ROLES.SUPER_ADMIN),
  validate({ params: idParamSchema, body: updateEditorialMemberSchema }),
  contentController.updateEditorialMember
);
editorialMemberRoutes.delete(
  '/:id',
  authenticateUser,
  authorizeRoles(ROLES.SUPER_ADMIN),
  validate({ params: idParamSchema }),
  contentController.deleteEditorialMember
);

export const faqRoutes = Router();
faqRoutes.get('/', validate({ query: listFaqQuerySchema }), contentController.listFaqs);
faqRoutes.post(
  '/',
  authenticateUser,
  authorizeRoles(ROLES.SUPER_ADMIN),
  validate({ body: createFaqSchema }),
  contentController.createFaq
);
faqRoutes.patch(
  '/:id',
  authenticateUser,
  authorizeRoles(ROLES.SUPER_ADMIN),
  validate({ params: idParamSchema, body: updateFaqSchema }),
  contentController.updateFaq
);
faqRoutes.delete(
  '/:id',
  authenticateUser,
  authorizeRoles(ROLES.SUPER_ADMIN),
  validate({ params: idParamSchema }),
  contentController.deleteFaq
);

export const announcementRoutes = Router();
announcementRoutes.get(
  '/',
  validate({ query: listAnnouncementQuerySchema }),
  contentController.listAnnouncements
);
announcementRoutes.post(
  '/',
  authenticateUser,
  authorizeRoles(ROLES.SUPER_ADMIN),
  validate({ body: createAnnouncementSchema }),
  contentController.createAnnouncement
);
announcementRoutes.patch(
  '/:id',
  authenticateUser,
  authorizeRoles(ROLES.SUPER_ADMIN),
  validate({ params: idParamSchema, body: updateAnnouncementSchema }),
  contentController.updateAnnouncement
);
announcementRoutes.delete(
  '/:id',
  authenticateUser,
  authorizeRoles(ROLES.SUPER_ADMIN),
  validate({ params: idParamSchema }),
  contentController.deleteAnnouncement
);

export const enquiryRoutes = Router();
enquiryRoutes.get(
  '/',
  authenticateUser,
  authorizeRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_IN_CHIEF),
  validate({ query: listEnquiryQuerySchema }),
  contentController.listEnquiries
);
enquiryRoutes.post(
  '/',
  apiRateLimiter,
  validate({ body: createEnquirySchema }),
  contentController.createEnquiry
);
enquiryRoutes.patch(
  '/:id',
  authenticateUser,
  authorizeRoles(ROLES.SUPER_ADMIN),
  validate({ params: idParamSchema, body: updateEnquirySchema }),
  contentController.updateEnquiry
);
