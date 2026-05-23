import api from './axios';

export const myAttendanceApi = async () => {
  const response = await api.get('/attendance/me');
  return response.data;
};

export const punchInApi = async (formData: FormData) => {
  const response = await api.post('/attendance/punch-in', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const punchOutApi = async (formData: FormData) => {
  const response = await api.post('/attendance/punch-out', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};
