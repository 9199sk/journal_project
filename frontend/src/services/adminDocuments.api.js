import axiosInstance from './axiosInstance.js';

export const fetchAdminStats = async () => {
  const res = await axiosInstance.get('/admin/documents/stats');
  return res.data.data;
};

export const fetchAdminDocuments = async (params = {}) => {
  const cleaned = {};
  Object.entries(params).forEach(([key, val]) => {
    if (val !== '' && val !== undefined && val !== null) {
      cleaned[key] = val;
    }
  });
  const res = await axiosInstance.get('/admin/documents', { params: cleaned });
  return { items: res.data.data || [], meta: res.data.meta };
};

export const uploadAdminDocument = async (formData) => {
  const res = await axiosInstance.post('/admin/documents', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 60000,
  });
  return res.data.data;
};

export const publishAdminDocument = async (id) => {
  const res = await axiosInstance.patch(`/admin/documents/${encodeURIComponent(id)}/publish`);
  return res.data.data;
};

export const unpublishAdminDocument = async (id) => {
  const res = await axiosInstance.patch(`/admin/documents/${encodeURIComponent(id)}/unpublish`);
  return res.data.data;
};

export const updateAdminDocument = async (id, payload) => {
  const res = await axiosInstance.patch(`/admin/documents/${encodeURIComponent(id)}`, payload);
  return res.data.data;
};

export const deleteAdminDocument = async (id) => {
  const res = await axiosInstance.delete(`/admin/documents/${encodeURIComponent(id)}`);
  return res.data;
};

export const fetchAdminDocumentBlob = async (id, mode = 'preview') => {
  const res = await axiosInstance.get(
    `/admin/documents/${encodeURIComponent(id)}/${mode === 'download' ? 'download' : 'preview'}`,
    { responseType: 'blob' }
  );
  return res.data;
};
