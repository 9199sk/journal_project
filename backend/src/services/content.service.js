import { HTTP_STATUS } from '../constants/httpStatus.js';
import { Announcement } from '../models/Announcement.js';
import { ContactEnquiry } from '../models/ContactEnquiry.js';
import { EditorialMember } from '../models/EditorialMember.js';
import { FAQ } from '../models/FAQ.js';
import { JournalContent } from '../models/JournalContent.js';
import { AppError } from '../utils/AppError.js';
import { paginateQuery } from '../utils/queryBuilder.js';
import { generateTrackingCode } from '../utils/trackingCode.js';

const updateOrThrow = async (Model, id, payload, label) => {
  const updated = await Model.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });
  if (!updated) {
    throw new AppError(`${label} not found.`, HTTP_STATUS.NOT_FOUND);
  }
  return updated;
};

const deleteOrThrow = async (Model, id, label) => {
  const deleted = await Model.findByIdAndDelete(id);
  if (!deleted) {
    throw new AppError(`${label} not found.`, HTTP_STATUS.NOT_FOUND);
  }
  return deleted;
};

// JournalContent (strictly public CMS content; never stores confidential manuscripts)
export const createJournalContent = (payload) => JournalContent.create(payload);

export const listJournalContents = (query = {}) => {
  const filter = {};
  if (query.section) filter.section = query.section;
  if (query.published !== undefined) filter.published = query.published === 'true';

  return paginateQuery(JournalContent, {
    filter,
    search: query.search,
    searchFields: ['title', 'slug'],
    page: query.page,
    limit: query.limit,
    sort: query.sort || 'section',
    allowedSortFields: ['section', 'title', 'createdAt', 'updatedAt'],
  });
};

export const getJournalContentBySlug = async (slug) => {
  const item = await JournalContent.findOne({ slug: slug.toLowerCase() });
  if (!item) {
    throw new AppError('Journal content section not found.', HTTP_STATUS.NOT_FOUND);
  }
  return item;
};

export const updateJournalContent = (id, payload) =>
  updateOrThrow(JournalContent, id, payload, 'Journal content');

export const deleteJournalContent = (id) => deleteOrThrow(JournalContent, id, 'Journal content');

// EditorialMember (Editorial Board, Reviewers Board, Executive Team)
export const createEditorialMember = (payload) => EditorialMember.create(payload);

export const listEditorialMembers = (query = {}) => {
  const filter = {};
  if (query.boardType) filter.boardType = query.boardType;
  if (query.isActive !== undefined) filter.isActive = query.isActive === 'true';

  return paginateQuery(EditorialMember, {
    filter,
    search: query.search,
    searchFields: ['name', 'designation', 'affiliation'],
    page: query.page,
    limit: query.limit,
    sort: query.sort || 'displayOrder',
    allowedSortFields: ['displayOrder', 'name', 'createdAt'],
  });
};

export const updateEditorialMember = (id, payload) =>
  updateOrThrow(EditorialMember, id, payload, 'Editorial member');

export const deleteEditorialMember = (id) => deleteOrThrow(EditorialMember, id, 'Editorial member');

// FAQ
export const createFaq = (payload) => FAQ.create(payload);

export const listFaqs = (query = {}) => {
  const filter = {};
  if (query.category) filter.category = query.category;
  if (query.isPublished !== undefined) filter.isPublished = query.isPublished === 'true';

  return paginateQuery(FAQ, {
    filter,
    search: query.search,
    searchFields: ['question', 'answer', 'category'],
    page: query.page,
    limit: query.limit,
    sort: query.sort || 'displayOrder',
    allowedSortFields: ['displayOrder', 'category', 'createdAt'],
  });
};

export const updateFaq = (id, payload) => updateOrThrow(FAQ, id, payload, 'FAQ');
export const deleteFaq = (id) => deleteOrThrow(FAQ, id, 'FAQ');

// Announcement
export const createAnnouncement = (payload) => Announcement.create(payload);

export const listAnnouncements = (query = {}) => {
  const filter = {};
  if (query.category) filter.category = query.category;
  if (query.isPublished !== undefined) filter.isPublished = query.isPublished === 'true';

  return paginateQuery(Announcement, {
    filter,
    search: query.search,
    searchFields: ['title', 'summary', 'content'],
    page: query.page,
    limit: query.limit,
    sort: query.sort || '-publishedAt',
    allowedSortFields: ['publishedAt', 'isPinned', 'createdAt'],
  });
};

export const updateAnnouncement = (id, payload) =>
  updateOrThrow(Announcement, id, payload, 'Announcement');
export const deleteAnnouncement = (id) => deleteOrThrow(Announcement, id, 'Announcement');

// ContactEnquiry
export const createEnquiry = (payload) =>
  ContactEnquiry.create({
    ...payload,
    referenceCode: generateTrackingCode('ENQ'),
  });

export const listEnquiries = (query = {}) => {
  const filter = {};
  if (query.status) filter.status = query.status;

  return paginateQuery(ContactEnquiry, {
    filter,
    search: query.search,
    searchFields: ['referenceCode', 'name', 'email', 'subject'],
    page: query.page,
    limit: query.limit,
    sort: query.sort || '-createdAt',
    allowedSortFields: ['createdAt', 'status'],
  });
};

export const updateEnquiry = async (id, payload) => {
  const updateData = { ...payload };
  if (payload.status === 'resolved') {
    updateData.resolvedAt = new Date();
  }
  return updateOrThrow(ContactEnquiry, id, updateData, 'Contact enquiry');
};
