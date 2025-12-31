import axios from 'axios';
import { auth } from '../config/firebase';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use(
  async (config) => {
    const user = auth.currentUser;
    if (user) {
      const token = await user.getIdToken();
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      auth.signOut();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ============= AUTH APIs =============
export const authAPI = {
  me: () => api.get('/api/auth/me'),
};

// ============= EVENTS APIs =============
export const eventsAPI = {
  getAll: (params) => api.get('/api/events', { params }),
  getById: (id) => api.get(`/api/events/${id}`),
  create: (data) => api.post('/api/events', data),
  update: (id, data) => api.put(`/api/events/${id}`, data),
  delete: (id) => api.delete(`/api/events/${id}`),
  suggestSlots: (data) => api.post('/api/events/suggest-slots', data),
};

// ============= REGISTRATIONS APIs =============
export const registrationsAPI = {
  register: (eventId) => api.post('/api/registrations', { eventId }),
  getUserRegistrations: (userId) => api.get(`/api/registrations/user/${userId}`),
  getEventRegistrations: (eventId) => api.get(`/api/registrations/event/${eventId}`),
  cancel: (id) => api.delete(`/api/registrations/${id}`),
};

// ============= ANALYTICS APIs =============
export const analyticsAPI = {
  getOverview: () => api.get('/api/analytics/overview'),
  getEventAnalytics: (eventId) => api.get(`/api/analytics/events/${eventId}`),
};

// ============= CALENDAR APIs =============
export const calendarAPI = {
  syncToGoogle: (eventId) => api.post('/api/calendar/sync', { eventId }),
  getAuthUrl: () => api.get('/api/calendar/auth-url'),
};

export default api;
