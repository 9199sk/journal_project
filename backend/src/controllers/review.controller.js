import { HTTP_STATUS } from '../constants/httpStatus.js';
import * as reviewService from '../services/review.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const submitReview = asyncHandler(async (req, res) => {
  const review = await reviewService.submitReview(req.body, req.user, req.ip);
  return sendSuccess(res, {
    statusCode: HTTP_STATUS.CREATED,
    message: 'Review submitted successfully.',
    data: review,
  });
});

export const listReviewsForManuscript = asyncHandler(async (req, res) => {
  const reviews = await reviewService.listReviewsForManuscript(req.params.manuscriptId, req.user);
  return sendSuccess(res, {
    message: 'Reviews retrieved successfully.',
    data: reviews,
  });
});
