import api from './axios';

export const myDSRApi = async () => {
  const response = await api.get('/dsr/me');
  return response.data;
};

export const submitDSRApi = async (payload: any) => {
  const response = await api.post('/dsr', payload);
  return response.data;
};
