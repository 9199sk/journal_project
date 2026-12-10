import { HTTP_STATUS } from '../constants/httpStatus.js';
import * as manuscriptService from '../services/manuscript.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createManuscript = asyncHandler(async (req, res) => {
  const manuscript = await manuscriptService.createManuscript(req.body, req.user, req.ip);
  return sendSuccess(res, {
    statusCode: HTTP_STATUS.CREATED,
    message: 'Manuscript submitted successfully.',
    data: manuscript,
  });
});

export const listManuscripts = asyncHandler(async (req, res) => {
  const result = await manuscriptService.listManuscripts(req.query, req.user);
  return sendSuccess(res, {
    message: 'Manuscripts retrieved successfully.',
    data: result.items,
    meta: result.meta,
  });
});

export const getManuscriptById = asyncHandler(async (req, res) => {
  const manuscript = await manuscriptService.getManuscriptById(req.params.id, req.user);
  return sendSuccess(res, {
    message: 'Manuscript retrieved successfully.',
    data: manuscript,
  });
});

export const updateManuscriptStatus = asyncHandler(async (req, res) => {
  const manuscript = await manuscriptService.transitionManuscriptStatus(
    req.params.id,
    req.body,
    req.user,
    req.ip
  );
  return sendSuccess(res, {
    message: 'Manuscript status updated successfully.',
    data: manuscript,
  });
});

export const assignReviewer = asyncHandler(async (req, res) => {
  const manuscript = await manuscriptService.assignReviewerToManuscript(
    req.params.id,
    req.body,
    req.user,
    req.ip
  );
  return sendSuccess(res, {
    message: 'Reviewer assigned successfully.',
    data: manuscript,
  });
});
