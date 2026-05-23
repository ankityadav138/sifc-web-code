import api from './axios';

export const adminDashboardApi = async () => {
  const response = await api.get('/dashboard/admin');
  return response.data;
};

export const managerDashboardApi = async () => {
  const response = await api.get('/dashboard/manager');
  return response.data;
};

export const telecallerDashboardApi = async () => {
  const response = await api.get('/dashboard/telecaller');
  return response.data;
};
