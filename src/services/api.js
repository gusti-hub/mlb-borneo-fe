import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add token to headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Dashboard API
export const dashboardAPI = {
  getData: (date = null) => 
    api.get('/dashboard/data', { params: { date } }),
  
  triggerCalculation: () => 
    api.post('/dashboard/calculate'),
  
  getPICPerformance: (picId, startDate, endDate) =>
    api.get(`/dashboard/pic/${picId}/performance`, { 
      params: { startDate, endDate } 
    }),
};

// Activities API
export const activitiesAPI = {
  getAll: (params = {}) => 
    api.get('/activities', { params }),
  
  getById: (id) => 
    api.get(`/activities/${id}`),
  
  create: (data) => 
    api.post('/activities', data),
  
  update: (id, data) => 
    api.put(`/activities/${id}`, data),
  
  delete: (id) => 
    api.delete(`/activities/${id}`),
};

// Attachments API
export const attachmentsAPI = {
  upload: (activityId, formData) => 
    api.post(`/attachments/${activityId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  
  getByActivity: (activityId) => 
    api.get(`/attachments/${activityId}`),
  
  delete: (attachmentId) => 
    api.delete(`/attachments/${attachmentId}`),
};

export default api;
