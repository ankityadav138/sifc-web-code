import api from './axios';

export const listAllUsersApi = async () => {
  const response = await api.get('/users');
  return response.data;
};

export const listManagersApi = async () => {
  const response = await api.get('/users', {params: {role: 'MANAGER'}});
  return response.data;
};

export const listTelecallersApi = async () => {
  const response = await api.get('/users', {params: {role: 'TELECALLER'}});
  return response.data;
};

export const listHRApi = async () => {
  const response = await api.get('/users', {params: {role: 'HR'}});
  return response.data;
};

export const updateUserApi = async (id: string, payload: any) => {
  const response = await api.put(`/users/${id}`, payload);
  return response.data;
};

export const deleteUserApi = async (id: string) => {
  const response = await api.delete(`/users/${id}`);
  return response.data;
};

export const toggleUserStatusApi = async (id: string, isActive: boolean) => {
  const response = await api.patch(`/users/${id}/status`, { isActive });
  return response.data;
};

export const getTeleCallerByManagerApi = async () => {
  const response = await api.get(`/manager/team-status`);
  return response.data;
};

export const assignTelecallerApi = async (
  telecallerId: string,
  managerId: string,
) => {
  const response = await api.post(`/users/${telecallerId}/assign`, {
    managerId,
  });
  return response.data;
};

export const assignManagerToTelecallerApi = async (
  telecallerId: string,
  managerId: string,
) => {
  const response = await api.patch(`/users/assign-manager`, {
    telecallerId,
    managerId,
  });
  return response.data;
};
