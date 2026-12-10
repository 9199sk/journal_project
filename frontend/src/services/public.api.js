import axiosInstance from './axiosInstance.js';
import {
  TEMP_ANNOUNCEMENTS,
  TEMP_ARTICLES,
  TEMP_EDITORIAL_MEMBERS,
  TEMP_FAQS,
  TEMP_ISSUES,
  TEMP_JOURNAL_CONTENTS,
} from '../data/tempJournalData.js';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1';

const buildPaginated = (items, page = 1, limit = 10) => {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.max(1, Number(limit) || 10);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeLimit));
  const start = (safePage - 1) * safeLimit;
  return {
    items: items.slice(start, start + safeLimit),
    meta: {
      page: safePage,
      limit: safeLimit,
      totalItems,
      totalPages,
      hasNextPage: safePage < totalPages,
      hasPrevPage: safePage > 1,
    },
  };
};

export const getPublishedDocumentUrl = (id, mode = 'download') =>
  `${API_BASE}/documents/published/${encodeURIComponent(id)}/${mode === 'preview' ? 'preview' : 'download'}`;

export const fetchJournalContentBySlug = async (slug) => {
  try {
    const res = await axiosInstance.get(`/journal-contents/${encodeURIComponent(slug)}`);
    if (res.data?.data) {
      return { data: res.data.data, isFallback: false };
    }
  } catch {
    // Fallback to temporary development data when DB is unseeded/offline
  }

  const fallback = TEMP_JOURNAL_CONTENTS[slug];
  if (!fallback) {
    throw new Error('Requested journal section was not found.');
  }
  return { data: fallback, isFallback: true };
};

export const fetchEditorialMembers = async ({ boardType, search = '', page = 1, limit = 12 } = {}) => {
  try {
    const params = { isActive: 'true', page, limit };
    if (boardType) params.boardType = boardType;
    if (search) params.search = search;

    const res = await axiosInstance.get('/editorial-members', { params });
    if (Array.isArray(res.data?.data) && res.data.data.length > 0) {
      return { items: res.data.data, meta: res.data.meta, isFallback: false };
    }
  } catch {
    // Fallback below
  }

  let filtered = TEMP_EDITORIAL_MEMBERS.filter((m) => (!boardType ? true : m.boardType === boardType));
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.affiliation.toLowerCase().includes(q) ||
        m.designation.toLowerCase().includes(q)
    );
  }
  return { ...buildPaginated(filtered, page, limit), isFallback: true };
};

export const fetchCurrentIssue = async () => {
  try {
    const res = await axiosInstance.get('/documents/published/current-issue');
    if (Array.isArray(res.data?.data) && res.data.data.length > 0) {
      const docs = res.data.data;
      const first = docs[0];
      return {
        data: {
          issue: {
            volume: first.volume || 1,
            issueNumber: first.issueNumber || 1,
            publicationYear: first.publicationYear,
            title: `Current Issue (${first.publicationYear})`,
          },
          articles: docs,
        },
        isFallback: false,
      };
    }
  } catch {
    // Fallback below
  }

  const issue = TEMP_ISSUES[0];
  const articles = TEMP_ARTICLES.filter((a) => a.journalIssue._id === issue._id);
  return { data: { issue, articles }, isFallback: true };
};

export const fetchArticles = async ({ search = '', category = '', publicationYear = '', page = 1, limit = 8 } = {}) => {
  try {
    const params = { page, limit };
    if (search) params.search = search;
    if (category) params.category = category;
    if (publicationYear) params.publicationYear = publicationYear;

    const res = await axiosInstance.get('/documents/published', { params });
    if (Array.isArray(res.data?.data) && res.data.data.length > 0) {
      return { items: res.data.data, meta: res.data.meta, isFallback: false };
    }
    if (res.status === 200 && (search || category || publicationYear)) {
      // Real DB connected, search yielded 0 items
      return { items: [], meta: res.data.meta, isFallback: false };
    }
  } catch {
    // Fallback below
  }

  let filtered = [...TEMP_ARTICLES];
  if (publicationYear) {
    filtered = filtered.filter(
      (a) => String(a.journalIssue?.publicationYear) === String(publicationYear)
    );
  }
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.abstract.toLowerCase().includes(q) ||
        (a.keywords || []).some((k) => k.toLowerCase().includes(q)) ||
        (a.authors || []).some((au) => au.name.toLowerCase().includes(q))
    );
  }
  return { ...buildPaginated(filtered, page, limit), isFallback: true };
};

export const fetchPublishedArchives = async ({ search = '', publicationYear = '', page = 1, limit = 20 } = {}) => {
  try {
    const params = { page, limit };
    if (search) params.search = search;
    if (publicationYear) params.publicationYear = publicationYear;
    const res = await axiosInstance.get('/documents/published/archives', { params });
    if (Array.isArray(res.data?.data) && res.data.data.length > 0) {
      return { years: res.data.data, meta: res.data.meta, isFallback: false };
    }
    if (res.status === 200 && (search || publicationYear)) {
      return { years: [], meta: res.data.meta, isFallback: false };
    }
  } catch {
    // Fallback below
  }

  let filtered = [...TEMP_ARTICLES];
  if (publicationYear) {
    filtered = filtered.filter(
      (a) => String(a.journalIssue?.publicationYear) === String(publicationYear)
    );
  }
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.abstract.toLowerCase().includes(q) ||
        (a.authors || []).some((au) => au.name.toLowerCase().includes(q))
    );
  }

  const grouped = filtered.reduce((acc, doc) => {
    const yr = String(doc.journalIssue?.publicationYear || 2026);
    if (!acc[yr]) acc[yr] = [];
    acc[yr].push(doc);
    return acc;
  }, {});

  const years = Object.keys(grouped)
    .sort((a, b) => Number(b) - Number(a))
    .map((yr) => ({ year: Number(yr), documents: grouped[yr] }));

  return {
    years,
    meta: buildPaginated(filtered, page, limit).meta,
    isFallback: true,
  };
};

export const fetchArticleById = async (id) => {
  try {
    const res = await axiosInstance.get(`/documents/published/${encodeURIComponent(id)}`);
    if (res.data?.data) {
      return { data: res.data.data, isFallback: false };
    }
  } catch (err) {
    const fallback = TEMP_ARTICLES.find((a) => a._id === id);
    if (fallback) {
      return { data: fallback, isFallback: true };
    }
    throw new Error(err.response?.data?.message || 'Published document not found.');
  }

  throw new Error('Published document not found.');
};

export const fetchAnnouncements = async ({ limit = 5 } = {}) => {
  try {
    const res = await axiosInstance.get('/announcements', {
      params: { isPublished: 'true', limit },
    });
    if (Array.isArray(res.data?.data) && res.data.data.length > 0) {
      return { items: res.data.data, isFallback: false };
    }
  } catch {
    // Fallback below
  }
  return { items: TEMP_ANNOUNCEMENTS.slice(0, limit), isFallback: true };
};

export const fetchFaqs = async ({ search = '', category = '' } = {}) => {
  try {
    const params = { isPublished: 'true', limit: 100 };
    if (search) params.search = search;
    if (category) params.category = category;
    const res = await axiosInstance.get('/faqs', { params });
    if (Array.isArray(res.data?.data) && res.data.data.length > 0) {
      return { items: res.data.data, isFallback: false };
    }
  } catch {
    // Fallback below
  }

  let filtered = [...TEMP_FAQS];
  if (category) {
    filtered = filtered.filter((f) => f.category === category);
  }
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter(
      (f) => f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q)
    );
  }
  return { items: filtered, isFallback: true };
};

export const submitContactEnquiry = async (payload) => {
  const res = await axiosInstance.post('/enquiries', payload);
  return res.data;
};
