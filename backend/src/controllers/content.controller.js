import { HTTP_STATUS } from '../constants/httpStatus.js';
import * as contentService from '../services/content.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Journal Contents
export const createJournalContent = asyncHandler(async (req, res) => {
  const item = await contentService.createJournalContent(req.body);
  return sendSuccess(res, { statusCode: HTTP_STATUS.CREATED, message: 'Content created.', data: item });
});

export const listJournalContents = asyncHandler(async (req, res) => {
  const result = await contentService.listJournalContents(req.query);
  return sendSuccess(res, { message: 'Contents retrieved.', data: result.items, meta: result.meta });
});

export const getJournalContentBySlug = asyncHandler(async (req, res) => {
  const item = await contentService.getJournalContentBySlug(req.params.slug);
  return sendSuccess(res, { message: 'Content retrieved.', data: item });
});

export const updateJournalContent = asyncHandler(async (req, res) => {
  const item = await contentService.updateJournalContent(req.params.id, req.body);
  return sendSuccess(res, { message: 'Content updated.', data: item });
});

export const deleteJournalContent = asyncHandler(async (req, res) => {
  await contentService.deleteJournalContent(req.params.id);
  return sendSuccess(res, { message: 'Content deleted.' });
});

// Editorial Members
export const createEditorialMember = asyncHandler(async (req, res) => {
  const item = await contentService.createEditorialMember(req.body);
  return sendSuccess(res, { statusCode: HTTP_STATUS.CREATED, message: 'Editorial member created.', data: item });
});

export const listEditorialMembers = asyncHandler(async (req, res) => {
  const result = await contentService.listEditorialMembers(req.query);
  return sendSuccess(res, { message: 'Editorial members retrieved.', data: result.items, meta: result.meta });
});

export const updateEditorialMember = asyncHandler(async (req, res) => {
  const item = await contentService.updateEditorialMember(req.params.id, req.body);
  return sendSuccess(res, { message: 'Editorial member updated.', data: item });
});

export const deleteEditorialMember = asyncHandler(async (req, res) => {
  await contentService.deleteEditorialMember(req.params.id);
  return sendSuccess(res, { message: 'Editorial member deleted.' });
});

// FAQs
export const createFaq = asyncHandler(async (req, res) => {
  const item = await contentService.createFaq(req.body);
  return sendSuccess(res, { statusCode: HTTP_STATUS.CREATED, message: 'FAQ created.', data: item });
});

export const listFaqs = asyncHandler(async (req, res) => {
  const result = await contentService.listFaqs(req.query);
  return sendSuccess(res, { message: 'FAQs retrieved.', data: result.items, meta: result.meta });
});

export const updateFaq = asyncHandler(async (req, res) => {
  const item = await contentService.updateFaq(req.params.id, req.body);
  return sendSuccess(res, { message: 'FAQ updated.', data: item });
});

export const deleteFaq = asyncHandler(async (req, res) => {
  await contentService.deleteFaq(req.params.id);
  return sendSuccess(res, { message: 'FAQ deleted.' });
});

// Announcements
export const createAnnouncement = asyncHandler(async (req, res) => {
  const item = await contentService.createAnnouncement(req.body);
  return sendSuccess(res, { statusCode: HTTP_STATUS.CREATED, message: 'Announcement created.', data: item });
});

export const listAnnouncements = asyncHandler(async (req, res) => {
  const result = await contentService.listAnnouncements(req.query);
  return sendSuccess(res, { message: 'Announcements retrieved.', data: result.items, meta: result.meta });
});

export const updateAnnouncement = asyncHandler(async (req, res) => {
  const item = await contentService.updateAnnouncement(req.params.id, req.body);
  return sendSuccess(res, { message: 'Announcement updated.', data: item });
});

export const deleteAnnouncement = asyncHandler(async (req, res) => {
  await contentService.deleteAnnouncement(req.params.id);
  return sendSuccess(res, { message: 'Announcement deleted.' });
});

// Contact Enquiries
export const createEnquiry = asyncHandler(async (req, res) => {
  const item = await contentService.createEnquiry(req.body);
  return sendSuccess(res, { statusCode: HTTP_STATUS.CREATED, message: 'Enquiry submitted.', data: item });
});

export const listEnquiries = asyncHandler(async (req, res) => {
  const result = await contentService.listEnquiries(req.query);
  return sendSuccess(res, { message: 'Enquiries retrieved.', data: result.items, meta: result.meta });
});

export const updateEnquiry = asyncHandler(async (req, res) => {
  const item = await contentService.updateEnquiry(req.params.id, req.body);
  return sendSuccess(res, { message: 'Enquiry updated.', data: item });
});
