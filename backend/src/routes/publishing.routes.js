import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import * as publishingController from '../controllers/publishing.controller.js';
import { authenticateUser, authorizeRoles } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { idParamSchema } from '../validators/common.validator.js';
import {
  createIssueSchema,
  listArticlesQuerySchema,
  listIssuesQuerySchema,
  publishArticleSchema,
  updateIssueSchema,
} from '../validators/publishing.validator.js';

export const issueRoutes = Router();
issueRoutes.get('/', validate({ query: listIssuesQuerySchema }), publishingController.listIssues);
issueRoutes.get('/current', publishingController.getCurrentIssue);
issueRoutes.post(
  '/',
  authenticateUser,
  authorizeRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_IN_CHIEF),
  validate({ body: createIssueSchema }),
  publishingController.createIssue
);
issueRoutes.patch(
  '/:id',
  authenticateUser,
  authorizeRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_IN_CHIEF),
  validate({ params: idParamSchema, body: updateIssueSchema }),
  publishingController.updateIssue
);

export const articleRoutes = Router();
articleRoutes.get('/', validate({ query: listArticlesQuerySchema }), publishingController.listArticles);
articleRoutes.post(
  '/publish',
  authenticateUser,
  authorizeRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_IN_CHIEF),
  validate({ body: publishArticleSchema }),
  publishingController.publishArticle
);
articleRoutes.get('/:id', validate({ params: idParamSchema }), publishingController.getArticleById);
