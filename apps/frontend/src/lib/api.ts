import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import type { MedicalProfilePayload, SymptomAnalysisDetail } from '@/types';

const rawApiBaseUrl = import.meta.env.VITE_API_BASE_URL || '/api';
export const API_BASE_URL = rawApiBaseUrl.replace(/\/+$/, '');

export const buildApiUrl = (path: string) => `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 300000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('medtwin_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string }>) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('medtwin_token');
      localStorage.removeItem('medtwin_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// --- Auth ---
export const authApi = {
  register: (data: MedicalProfilePayload & { username: string; email: string; password: string }) =>
    apiClient.post('/auth/register', data),
  login: (data: { username: string; password: string }) => apiClient.post('/auth/login', data),
  getProfile: () => apiClient.get('/auth/profile'),
  updateProfile: (data: MedicalProfilePayload) => apiClient.put('/auth/profile', data),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    apiClient.post('/auth/change-password', data),
};

// --- Health Records ---
export const healthRecordsApi = {
  create: (data: any) => apiClient.post('/health-records', data),
  list: (params?: { limit?: number; offset?: number }) =>
    apiClient.get('/health-records', { params }),
  statistics: (params?: { startDate?: string; endDate?: string }) =>
    apiClient.get('/health-records/statistics', { params }),
  get: (id: number) => apiClient.get(`/health-records/${id}`),
  update: (id: number, data: any) => apiClient.put(`/health-records/${id}`, data),
  delete: (id: number) => apiClient.delete(`/health-records/${id}`),
};

// --- Health Trends ---
export const healthTrendsApi = {
  getTrend: (params?: { startDate?: string; endDate?: string; predictDays?: number }) =>
    apiClient.get('/health-trends', { params }),
};

// --- Medical Reports ---
export const medicalReportsApi = {
  create: (data: any) => apiClient.post('/medical-reports', data),
  list: (params?: { limit?: number; offset?: number }) =>
    apiClient.get('/medical-reports', { params }),
  latestWarning: () => apiClient.get('/medical-reports/latest-warning'),
  get: (id: number) => apiClient.get(`/medical-reports/${id}`),
  update: (id: number, data: any) => apiClient.put(`/medical-reports/${id}`, data),
  delete: (id: number) => apiClient.delete(`/medical-reports/${id}`),
};

// --- Symptom Analysis ---
export const symptomAnalysisApi = {
  create: (data: {
    symptom_text?: string;
    image_url?: string;
    duration?: string;
    pain_level?: number;
  }) => apiClient.post('/symptom-analysis', data),
  list: (params?: { limit?: number; offset?: number }) =>
    apiClient.get('/symptom-analysis', { params }),
  getByRisk: (level: string) => apiClient.get(`/symptom-analysis/risk/${level}`),
  getDetail: (id: number) => apiClient.get<SymptomAnalysisDetail>(`/symptom-analysis/detail/${id}`),
  get: (id: number) => apiClient.get(`/symptom-analysis/${id}`),
  update: (id: number, data: any) => apiClient.put(`/symptom-analysis/${id}`, data),
  delete: (id: number) => apiClient.delete(`/symptom-analysis/${id}`),
};

// --- Disease Predictions ---
export const diseasePredictionsApi = {
  create: (data: any) => apiClient.post('/disease-predictions', data),
  list: (params?: { limit?: number; offset?: number }) =>
    apiClient.get('/disease-predictions', { params }),
  latest: () => apiClient.get('/disease-predictions/latest'),
  get: (id: number) => apiClient.get(`/disease-predictions/${id}`),
  update: (id: number, data: any) => apiClient.put(`/disease-predictions/${id}`, data),
  delete: (id: number) => apiClient.delete(`/disease-predictions/${id}`),
};

// --- Health Simulations ---
export const healthSimulationsApi = {
  create: (data: {
    input: {
      daily_exercise_minutes: number;
      sleep_hours: number;
      sugar_intake: number;
      daily_calories: number;
    };
  }) => apiClient.post('/health-simulations', data),
  list: (params?: { limit?: number; offset?: number }) =>
    apiClient.get('/health-simulations', { params }),
  get: (id: number) => apiClient.get(`/health-simulations/${id}`),
  delete: (id: number) => apiClient.delete(`/health-simulations/${id}`),
};

// --- Chat History ---
export const chatHistoryApi = {
  send: (message: string) => apiClient.post('/chat-history/send', { message }),
  list: (params?: { limit?: number; offset?: number }) =>
    apiClient.get('/chat-history', { params }),
  get: (id: number) => apiClient.get(`/chat-history/${id}`),
  delete: (id: number) => apiClient.delete(`/chat-history/${id}`),
  deleteAll: () => apiClient.delete('/chat-history'),
};

// --- Upload ---
export const uploadApi = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  uploadBatch: (files: File[]) => {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    return apiClient.post('/upload/batch', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getDownloadUrl: (key: string, expires?: number) =>
    apiClient.get('/upload/download', { params: { key, expires } }),
  deleteFile: (key: string) => apiClient.delete(`/upload/${key}`),
};
