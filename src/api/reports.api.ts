import api from './axios';

type ReportParams = Record<string, string>;

export const callReportsApi = async (params?: ReportParams) => {
  const response = await api.get('/reports/calls', { params });
  return response.data;
};

export const attendanceReportsApi = async (params?: ReportParams) => {
  const response = await api.get('/reports/attendance', { params });
  return response.data;
};

export const dsrReportsApi = async (params?: ReportParams) => {
  const response = await api.get('/reports/dsr', { params });
  return response.data;
};

export const telecallerSummaryApi = async (params?: ReportParams) => {
  const response = await api.get('/reports/telecaller-summary', { params });
  return response.data;
};
