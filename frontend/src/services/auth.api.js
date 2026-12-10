import axiosInstance from './axiosInstance.js';

export const loginRequest = async (credentials) => {
  const res = await axiosInstance.post('/auth/login', credentials);
  return res.data;
};

export const logoutRequest = async () => {
  const res = await axiosInstance.post('/auth/logout');
  return res.data;
};

export const refreshSessionRequest = async () => {
  const res = await axiosInstance.post('/auth/refresh');
  return res.data;
};

export const fetchCurrentUserRequest = async () => {
  const res = await axiosInstance.get('/auth/me');
  return res.data;
};
