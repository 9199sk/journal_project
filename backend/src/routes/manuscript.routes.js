import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import * as manuscriptController from '../controllers/manuscript.controller.js';
import {
  authenticateUser,
  authorizeResourceOwnership,
  authorizeRoles,
} from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { Manuscript } from '../models/Manuscript.js';
import { idParamSchema } from '../validators/common.validator.js';
import {
  assignReviewerSchema,
  createManuscriptSchema,
  listManuscriptsQuerySchema,
  updateManuscriptStatusSchema,
} from '../validators/manuscript.validator.js';

const router = Router();

const canReadManuscript = (manuscript, user) => {
  if (user.role === ROLES.AUTHOR) {
    return String(manuscript.correspondingAuthor) === String(user._id);
  }
  if (user.role === ROLES.EDITOR) {
    return String(manuscript.assignedEditor) === String(user._id);
  }
  if (user.role === ROLES.REVIEWER) {
    return manuscript.assignedReviewers.some(
      (entry) =>
        String(entry.reviewer) === String(user._id) &&
        ['invited', 'accepted', 'completed'].includes(entry.status)
    );
  }
  return false;
};

const canManageAssignedManuscript = (manuscript, user) =>
  user.role === ROLES.EDITOR && String(manuscript.assignedEditor) === String(user._id);

router.use(authenticateUser);

router.get('/', validate({ query: listManuscriptsQuerySchema }), manuscriptController.listManuscripts);

router.post(
  '/',
  authorizeRoles(ROLES.AUTHOR, ROLES.SUPER_ADMIN),
  validate({ body: createManuscriptSchema }),
  manuscriptController.createManuscript
);

router.get(
  '/:id',
  validate({ params: idParamSchema }),
  authorizeResourceOwnership({
    loadResource: (req) => Manuscript.findById(req.params.id),
    bypassRoles: [ROLES.SUPER_ADMIN, ROLES.EDITOR_IN_CHIEF],
    checkAccess: canReadManuscript,
  }),
  manuscriptController.getManuscriptById
);

router.patch(
  '/:id/status',
  authorizeRoles(ROLES.EDITOR, ROLES.EDITOR_IN_CHIEF, ROLES.SUPER_ADMIN),
  validate({ params: idParamSchema, body: updateManuscriptStatusSchema }),
  authorizeResourceOwnership({
    loadResource: (req) => Manuscript.findById(req.params.id),
    bypassRoles: [ROLES.SUPER_ADMIN, ROLES.EDITOR_IN_CHIEF],
    checkAccess: canManageAssignedManuscript,
  }),
  manuscriptController.updateManuscriptStatus
);

router.post(
  '/:id/assign-reviewer',
  authorizeRoles(ROLES.EDITOR, ROLES.EDITOR_IN_CHIEF, ROLES.SUPER_ADMIN),
  validate({ params: idParamSchema, body: assignReviewerSchema }),
  authorizeResourceOwnership({
    loadResource: (req) => Manuscript.findById(req.params.id),
    bypassRoles: [ROLES.SUPER_ADMIN, ROLES.EDITOR_IN_CHIEF],
    checkAccess: canManageAssignedManuscript,
  }),
  manuscriptController.assignReviewer
);

export default router;
