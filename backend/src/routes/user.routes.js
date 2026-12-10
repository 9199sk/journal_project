import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import * as userController from '../controllers/user.controller.js';
import { authenticateUser, authorizeRoles } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { idParamSchema } from '../validators/common.validator.js';
import {
  createUserSchema,
  listUsersQuerySchema,
  updateUserRoleSchema,
  updateUserStatusSchema,
} from '../validators/user.validator.js';

const router = Router();

router.use(authenticateUser);

router.get(
  '/',
  authorizeRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_IN_CHIEF, ROLES.EDITOR),
  validate({ query: listUsersQuerySchema }),
  userController.listUsers
);
router.post('/', authorizeRoles(ROLES.SUPER_ADMIN), validate({ body: createUserSchema }), userController.createUser);
router.get('/:id', authorizeRoles(ROLES.SUPER_ADMIN), validate({ params: idParamSchema }), userController.getUserById);
router.patch(
  '/:id/status',
  authorizeRoles(ROLES.SUPER_ADMIN),
  validate({ params: idParamSchema, body: updateUserStatusSchema }),
  userController.updateUserStatus
);
router.patch(
  '/:id/role',
  authorizeRoles(ROLES.SUPER_ADMIN),
  validate({ params: idParamSchema, body: updateUserRoleSchema }),
  userController.updateUserRole
);

export default router;
