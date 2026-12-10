import { HTTP_STATUS } from '../constants/httpStatus.js';
import * as publishingService from '../services/publishing.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createIssue = asyncHandler(async (req, res) => {
  const issue = await publishingService.createIssue(req.body);
  return sendSuccess(res, {
    statusCode: HTTP_STATUS.CREATED,
    message: 'Journal issue created successfully.',
    data: issue,
  });
});

export const listIssues = asyncHandler(async (req, res) => {
  const result = await publishingService.listIssues(req.query);
  return sendSuccess(res, {
    message: 'Journal issues retrieved successfully.',
    data: result.items,
    meta: result.meta,
  });
});

export const getCurrentIssue = asyncHandler(async (_req, res) => {
  const data = await publishingService.getCurrentIssueWithArticles();
  return sendSuccess(res, {
    message: 'Current issue retrieved successfully.',
    data,
  });
});

export const updateIssue = asyncHandler(async (req, res) => {
  const issue = await publishingService.updateIssue(req.params.id, req.body);
  return sendSuccess(res, {
    message: 'Journal issue updated successfully.',
    data: issue,
  });
});

export const publishArticle = asyncHandler(async (req, res) => {
  const article = await publishingService.publishArticle(
    { ...req.body, actorId: req.user._id },
    req.ip
  );
  return sendSuccess(res, {
    statusCode: HTTP_STATUS.CREATED,
    message: 'Article published successfully.',
    data: article,
  });
});

export const listArticles = asyncHandler(async (req, res) => {
  const result = await publishingService.listArticles(req.query);
  return sendSuccess(res, {
    message: 'Articles retrieved successfully.',
    data: result.items,
    meta: result.meta,
  });
});

export const getArticleById = asyncHandler(async (req, res) => {
  const article = await publishingService.getArticleById(req.params.id);
  return sendSuccess(res, {
    message: 'Article retrieved successfully.',
    data: article,
  });
});
