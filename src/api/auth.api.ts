import api from "./axios";

export const loginApi = async (
  payload: {
    phone: string;
    password: string;
  },
) => {
  const response = await api.post(
    '/auth/login',
    payload,
  );

  return response.data;
};

export const registerApi = async (
  payload: {
    name: string,
    email: string,
    phone: string,
    password: string,
    role: string
  },
) => {
  const response = await api.post(
    '/auth/register',
    payload,
  );

  return response.data;
};