import { HTTP_STATUS } from '../constants/httpStatus.js';
import { ROLES } from '../constants/roles.js';
import { Manuscript } from '../models/Manuscript.js';
import { Review } from '../models/Review.js';
import { AppError } from '../utils/AppError.js';
import { withTransaction } from '../utils/transaction.js';
import { recordAuditLog } from './audit.service.js';
import { createNotification } from './notification.service.js';

export const submitReview = async (payload, reviewerUser, ipAddress = '') => {
  return withTransaction(async (session) => {
    const manuscript = await Manuscript.findById(payload.manuscript).session(session);
    if (!manuscript) {
      throw new AppError('Manuscript not found.', HTTP_STATUS.NOT_FOUND);
    }

    if (String(manuscript.correspondingAuthor) === String(reviewerUser._id)) {
      throw new AppError(
        'Corresponding author cannot review their own manuscript.',
        HTTP_STATUS.CONFLICT
      );
    }

    const round = payload.round || manuscript.currentRound || 1;

    const assignment = manuscript.assignedReviewers.find(
      (entry) =>
        String(entry.reviewer) === String(reviewerUser._id) &&
        entry.round === round &&
        ['invited', 'accepted'].includes(entry.status)
    );

    if (!assignment) {
      throw new AppError(
        'You are not assigned as an active reviewer for this manuscript round.',
        HTTP_STATUS.FORBIDDEN
      );
    }

    const review = new Review({
      manuscript: manuscript._id,
      reviewer: reviewerUser._id,
      round,
      recommendation: payload.recommendation,
      commentsToAuthor: payload.commentsToAuthor,
      confidentialComments: payload.confidentialComments || '',
      scores: payload.scores,
      submittedAt: new Date(),
    });

    await review.save({ session });

    assignment.status = 'completed';
    assignment.respondedAt = new Date();
    await manuscript.save({ session });

    const notifyRecipient = manuscript.assignedEditor || manuscript.correspondingAuthor;
    await createNotification(
      {
        recipient: notifyRecipient,
        type: 'review_submitted',
        title: `Review submitted for ${manuscript.manuscriptId}`,
        message: `Round ${round} peer review completed with recommendation "${payload.recommendation}".`,
        relatedManuscript: manuscript._id,
      },
      session
    );

    await recordAuditLog(
      {
        actor: reviewerUser._id,
        actorRole: reviewerUser.role,
        action: 'REVIEW_SUBMITTED',
        entityType: 'Review',
        entityId: review._id,
        details: {
          manuscriptId: manuscript.manuscriptId,
          round,
          recommendation: payload.recommendation,
        },
        ipAddress,
      },
      session
    );

    return review;
  });
};

export const listReviewsForManuscript = async (manuscriptId, user) => {
  const filter = { manuscript: manuscriptId };
  if (user.role === ROLES.REVIEWER) {
    filter.reviewer = user._id;
  }

  const isEditorial = [ROLES.SUPER_ADMIN, ROLES.EDITOR_IN_CHIEF, ROLES.EDITOR].includes(user.role);
  const selectFields = isEditorial || user.role === ROLES.REVIEWER ? '' : '-confidentialComments';

  let query = Review.find(filter)
    .select(selectFields)
    .sort({ round: -1, submittedAt: -1 });

  if (isEditorial) {
    query = query.populate('reviewer', 'name affiliation');
  }

  const reviews = await query.exec();

  if (user.role === ROLES.AUTHOR) {
    return reviews.map((r) => {
      const obj = r.toJSON();
      delete obj.reviewer;
      delete obj.confidentialComments;
      return obj;
    });
  }

  return reviews;
};
