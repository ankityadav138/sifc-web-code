import api from './axios';

export const myCallsApi = async () => {
  const response = await api.get('/calls/me');
  return response.data;
};

export const createCallApi = async (payload: any) => {
  const response = await api.post('/calls', payload);
  return response.data;
};

export const getUserCallsLogsApi = async (userId: any) => {
  const response = await api.get(`calls/user-call-logs/${userId}`);
  return response.data;
};