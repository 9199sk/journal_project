import axiosInstance from './axiosInstance.js';

export const fetchApiHealth = async () => {
  const response = await axiosInstance.get('/health');
  return response.data;
};
