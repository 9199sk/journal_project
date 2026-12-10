import { Router } from 'express';
import { z } from 'zod';
import { ROLES } from '../constants/roles.js';
import * as reviewController from '../controllers/review.controller.js';
import {
  authenticateUser,
  authorizeResourceOwnership,
  authorizeRoles,
} from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { Manuscript } from '../models/Manuscript.js';
import { objectIdSchema } from '../validators/common.validator.js';
import { createReviewSchema } from '../validators/manuscript.validator.js';

const router = Router();

const canReadManuscriptReviews = (manuscript, user) => {
  if (user.role === ROLES.AUTHOR) {
    return String(manuscript.correspondingAuthor) === String(user._id);
  }
  if (user.role === ROLES.EDITOR) {
    return String(manuscript.assignedEditor) === String(user._id);
  }
  if (user.role === ROLES.REVIEWER) {
    return manuscript.assignedReviewers.some(
      (entry) => String(entry.reviewer) === String(user._id)
    );
  }
  return false;
};

router.use(authenticateUser);

router.post(
  '/',
  authorizeRoles(ROLES.REVIEWER),
  validate({ body: createReviewSchema }),
  reviewController.submitReview
);

router.get(
  '/manuscript/:manuscriptId',
  validate({ params: z.object({ manuscriptId: objectIdSchema }) }),
  authorizeResourceOwnership({
    loadResource: (req) => Manuscript.findById(req.params.manuscriptId),
    bypassRoles: [ROLES.SUPER_ADMIN, ROLES.EDITOR_IN_CHIEF],
    checkAccess: canReadManuscriptReviews,
  }),
  reviewController.listReviewsForManuscript
);

export default router;
