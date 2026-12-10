import { Router } from 'express';
import authRoutes from './auth.routes.js';
import {
  announcementRoutes,
  editorialMemberRoutes,
  enquiryRoutes,
  faqRoutes,
  journalContentRoutes,
} from './content.routes.js';
import { adminDocumentRoutes, publicDocumentRoutes } from './document.routes.js';
import healthRoutes from './health.routes.js';
import manuscriptRoutes from './manuscript.routes.js';
import { articleRoutes, issueRoutes } from './publishing.routes.js';
import reviewRoutes from './review.routes.js';
import { auditLogRoutes, notificationRoutes } from './system.routes.js';
import userRoutes from './user.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/journal-contents', journalContentRoutes);
router.use('/editorial-members', editorialMemberRoutes);
router.use('/faqs', faqRoutes);
router.use('/announcements', announcementRoutes);
router.use('/enquiries', enquiryRoutes);
router.use('/manuscripts', manuscriptRoutes);
router.use('/reviews', reviewRoutes);
router.use('/issues', issueRoutes);
router.use('/articles', articleRoutes);
router.use('/documents', publicDocumentRoutes);
router.use('/admin/documents', adminDocumentRoutes);
router.use('/notifications', notificationRoutes);
router.use('/audit-logs', auditLogRoutes);

export default router;
