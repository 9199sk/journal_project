import { HTTP_STATUS } from '../constants/httpStatus.js';
import { ALLOWED_MANUSCRIPT_TRANSITIONS, MANUSCRIPT_STATUS } from '../constants/manuscriptStates.js';
import { ROLES } from '../constants/roles.js';
import { Manuscript } from '../models/Manuscript.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { paginateQuery } from '../utils/queryBuilder.js';
import { generateTrackingCode } from '../utils/trackingCode.js';
import { withTransaction } from '../utils/transaction.js';
import { recordAuditLog } from './audit.service.js';
import { createNotification } from './notification.service.js';

const FINAL_DECISION_STATUSES = [
  MANUSCRIPT_STATUS.ACCEPTED,
  MANUSCRIPT_STATUS.REJECTED,
  MANUSCRIPT_STATUS.DESK_REJECTED,
  MANUSCRIPT_STATUS.IN_PRODUCTION,
  MANUSCRIPT_STATUS.PUBLISHED,
];

export const sanitizeManuscriptForRole = (manuscriptDoc, user) => {
  const obj = typeof manuscriptDoc.toJSON === 'function' ? manuscriptDoc.toJSON() : { ...manuscriptDoc };
  if (user?.role === ROLES.REVIEWER) {
    delete obj.authors;
    delete obj.correspondingAuthor;
    delete obj.decisionNotes;
    if (obj.files) {
      delete obj.files.titlePage;
    }
    obj.assignedReviewers = (obj.assignedReviewers || []).filter(
      (entry) => String(entry.reviewer?._id || entry.reviewer) === String(user._id)
    );
  }
  return obj;
};

export const createManuscript = async (payload, actor, ipAddress = '') => {
  const correspondingAuthorId =
    actor.role === ROLES.AUTHOR ? actor._id : payload.correspondingAuthor || actor._id;

  const authorUser = await User.findById(correspondingAuthorId);
  if (!authorUser) {
    throw new AppError('Corresponding author user does not exist.', HTTP_STATUS.BAD_REQUEST);
  }

  return withTransaction(async (session) => {
    const manuscript = new Manuscript({
      ...payload,
      correspondingAuthor: correspondingAuthorId,
      manuscriptId: generateTrackingCode('JMS'),
      status: payload.status || MANUSCRIPT_STATUS.SUBMITTED,
      submittedAt: new Date(),
    });

    await manuscript.save({ session });

    await createNotification(
      {
        recipient: manuscript.correspondingAuthor,
        type: 'manuscript_submitted',
        title: `Manuscript ${manuscript.manuscriptId} received`,
        message: `Your manuscript "${manuscript.title}" has been logged with status ${manuscript.status}.`,
        relatedManuscript: manuscript._id,
      },
      session
    );

    await recordAuditLog(
      {
        actor: actor._id,
        actorRole: actor.role,
        action: 'MANUSCRIPT_CREATED',
        entityType: 'Manuscript',
        entityId: manuscript._id,
        details: { manuscriptId: manuscript.manuscriptId, status: manuscript.status },
        ipAddress,
      },
      session
    );

    return manuscript;
  });
};

export const listManuscripts = async (query = {}, user) => {
  const filter = {};
  if (query.status) filter.status = query.status;
  if (query.category) filter.category = query.category;

  if (user.role === ROLES.AUTHOR) {
    filter.correspondingAuthor = user._id;
  } else if (user.role === ROLES.EDITOR) {
    filter.assignedEditor = user._id;
  } else if (user.role === ROLES.REVIEWER) {
    filter['assignedReviewers.reviewer'] = user._id;
  } else {
    if (query.correspondingAuthor) filter.correspondingAuthor = query.correspondingAuthor;
    if (query.assignedEditor) filter.assignedEditor = query.assignedEditor;
  }

  const result = await paginateQuery(Manuscript, {
    filter,
    search: query.search,
    searchFields: ['manuscriptId', 'title', 'category'],
    page: query.page,
    limit: query.limit,
    sort: query.sort || '-submittedAt',
    allowedSortFields: ['submittedAt', 'createdAt', 'status', 'manuscriptId'],
    populate: [
      { path: 'correspondingAuthor', select: 'name email affiliation' },
      { path: 'assignedEditor', select: 'name email' },
    ],
  });

  return {
    items: result.items.map((item) => sanitizeManuscriptForRole(item, user)),
    meta: result.meta,
  };
};

export const getManuscriptById = async (id, user = null) => {
  const manuscript = await Manuscript.findById(id)
    .populate('correspondingAuthor', 'name email affiliation')
    .populate('assignedEditor', 'name email')
    .populate('assignedReviewers.reviewer', 'name email expertise');

  if (!manuscript) {
    throw new AppError('Manuscript not found.', HTTP_STATUS.NOT_FOUND);
  }

  return user ? sanitizeManuscriptForRole(manuscript, user) : manuscript;
};

export const transitionManuscriptStatus = async (id, payload, actor, ipAddress = '') => {
  if (
    FINAL_DECISION_STATUSES.includes(payload.status) &&
    ![ROLES.EDITOR_IN_CHIEF, ROLES.SUPER_ADMIN].includes(actor.role)
  ) {
    throw new AppError(
      'Only Editor-in-Chief or Super Admin can issue final editorial decisions.',
      HTTP_STATUS.FORBIDDEN
    );
  }

  return withTransaction(async (session) => {
    const manuscript = await Manuscript.findById(id).session(session);
    if (!manuscript) {
      throw new AppError('Manuscript not found.', HTTP_STATUS.NOT_FOUND);
    }

    const allowedNext = ALLOWED_MANUSCRIPT_TRANSITIONS[manuscript.status] || [];
    if (payload.status !== manuscript.status && !allowedNext.includes(payload.status)) {
      throw new AppError(
        `Invalid manuscript status transition from "${manuscript.status}" to "${payload.status}".`,
        HTTP_STATUS.CONFLICT
      );
    }

    const previousStatus = manuscript.status;
    manuscript.status = payload.status;

    if (
      payload.assignedEditor !== undefined &&
      [ROLES.EDITOR_IN_CHIEF, ROLES.SUPER_ADMIN].includes(actor.role)
    ) {
      manuscript.assignedEditor = payload.assignedEditor;
    }
    if (payload.decisionNotes !== undefined) {
      manuscript.decisionNotes = payload.decisionNotes;
    }

    await manuscript.save({ session });

    await createNotification(
      {
        recipient: manuscript.correspondingAuthor,
        type: 'decision_made',
        title: `Status update for ${manuscript.manuscriptId}`,
        message: `Manuscript status changed from ${previousStatus} to ${manuscript.status}.`,
        relatedManuscript: manuscript._id,
      },
      session
    );

    await recordAuditLog(
      {
        actor: actor._id,
        actorRole: actor.role,
        action: 'MANUSCRIPT_STATUS_UPDATED',
        entityType: 'Manuscript',
        entityId: manuscript._id,
        details: { from: previousStatus, to: manuscript.status },
        ipAddress,
      },
      session
    );

    return manuscript;
  });
};

export const assignReviewerToManuscript = async (
  manuscriptId,
  { reviewerId, dueDate },
  actor,
  ipAddress = ''
) => {
  return withTransaction(async (session) => {
    const [manuscript, reviewer] = await Promise.all([
      Manuscript.findById(manuscriptId).session(session),
      User.findById(reviewerId).session(session),
    ]);

    if (!manuscript) {
      throw new AppError('Manuscript not found.', HTTP_STATUS.NOT_FOUND);
    }
    if (!reviewer || !reviewer.isActive) {
      throw new AppError('Target reviewer account is unavailable.', HTTP_STATUS.BAD_REQUEST);
    }
    if (![ROLES.REVIEWER, ROLES.EDITOR, ROLES.EDITOR_IN_CHIEF].includes(reviewer.role)) {
      throw new AppError('Selected user does not have a reviewer-eligible role.', HTTP_STATUS.BAD_REQUEST);
    }
    if (String(manuscript.correspondingAuthor) === String(reviewer._id)) {
      throw new AppError('Corresponding author cannot be assigned as reviewer.', HTTP_STATUS.CONFLICT);
    }

    const alreadyAssigned = manuscript.assignedReviewers.some(
      (entry) =>
        String(entry.reviewer) === String(reviewer._id) &&
        entry.round === manuscript.currentRound &&
        entry.status !== 'cancelled'
    );
    if (alreadyAssigned) {
      throw new AppError('Reviewer is already assigned for this review round.', HTTP_STATUS.CONFLICT);
    }

    manuscript.assignedReviewers.push({
      reviewer: reviewer._id,
      round: manuscript.currentRound,
      status: 'invited',
      invitedAt: new Date(),
      dueDate: dueDate || null,
    });

    await manuscript.save({ session });

    await createNotification(
      {
        recipient: reviewer._id,
        type: 'review_invited',
        title: `Review invitation: ${manuscript.manuscriptId}`,
        message: `You have been invited to review "${manuscript.title}" (Round ${manuscript.currentRound}).`,
        relatedManuscript: manuscript._id,
      },
      session
    );

    await recordAuditLog(
      {
        actor: actor._id,
        actorRole: actor.role,
        action: 'REVIEWER_ASSIGNED',
        entityType: 'Manuscript',
        entityId: manuscript._id,
        details: { reviewerId: reviewer._id, round: manuscript.currentRound },
        ipAddress,
      },
      session
    );

    return manuscript;
  });
};
