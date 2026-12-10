import { HTTP_STATUS } from '../constants/httpStatus.js';
import { ROLES } from '../constants/roles.js';
import * as userService from '../services/user.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createUser = asyncHandler(async (req, res) => {
  const user = await userService.createUser(req.body);
  return sendSuccess(res, {
    statusCode: HTTP_STATUS.CREATED,
    message: 'User created successfully.',
    data: user,
  });
});

export const listUsers = asyncHandler(async (req, res) => {
  const scopedQuery = { ...req.query };
  if (req.user.role === ROLES.EDITOR) {
    scopedQuery.role = ROLES.REVIEWER;
    scopedQuery.isActive = 'true';
  }

  const result = await userService.listUsers(scopedQuery);
  return sendSuccess(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'Users retrieved successfully.',
    data: result.items,
    meta: result.meta,
  });
});

export const getUserById = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id);
  return sendSuccess(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'User retrieved successfully.',
    data: user,
  });
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await userService.updateUserStatus(
    req.params.id,
    req.body.isActive,
    req.user,
    req.ip || ''
  );
  return sendSuccess(res, {
    statusCode: HTTP_STATUS.OK,
    message: `User account ${user.isActive ? 'activated' : 'deactivated'} successfully.`,
    data: user,
  });
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const user = await userService.updateUserRole(
    req.params.id,
    req.body.role,
    req.user,
    req.ip || ''
  );
  return sendSuccess(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'User role updated successfully.',
    data: user,
  });
});
