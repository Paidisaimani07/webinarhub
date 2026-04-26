import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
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

// Add response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

const authService = {
  // Authentication endpoints
  login: async (credentials) => {
    try {
      const response = await api.post('/auth/login', credentials);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Login failed');
    }
  },

  register: async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Registration failed');
    }
  },

  adminLogin: async (credentials) => {
    try {
      const response = await api.post('/auth/admin/login', credentials);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Admin login failed');
    }
  },

  getCurrentUser: async () => {
    try {
      const response = await api.get('/auth/me');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to get user data');
    }
  },

  // Webinar endpoints
  getWebinars: async (page = 0, size = 10, sortBy = 'createdAt', sortDir = 'desc') => {
    try {
      const response = await api.get(`/webinars?page=${page}&size=${size}&sortBy=${sortBy}&sortDir=${sortDir}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch webinars');
    }
  },

  getWebinarById: async (id) => {
    try {
      const response = await api.get(`/webinars/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch webinar');
    }
  },

  createWebinar: async (webinarData) => {
    try {
      let config = {};
      if (webinarData instanceof FormData) {
          config = { headers: { 'Content-Type': 'multipart/form-data' } };
      }
      const response = await api.post('/webinars', webinarData, config);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to create webinar');
    }
  },

  updateWebinar: async (id, webinarData) => {
    try {
      const response = await api.put(`/webinars/${id}`, webinarData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update webinar');
    }
  },

  deleteWebinar: async (id) => {
    try {
      await api.delete(`/webinars/${id}`);
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to delete webinar');
    }
  },

  getUpcomingWebinars: async () => {
    try {
      const response = await api.get('/webinars/upcoming');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch upcoming webinars');
    }
  },

  getPastWebinars: async () => {
    try {
      const response = await api.get('/webinars/past');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch past webinars');
    }
  },

  getLiveWebinars: async () => {
    try {
      const response = await api.get('/webinars/live');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch live webinars');
    }
  },

  searchWebinars: async (keyword) => {
    try {
      const response = await api.get(`/webinars/search?keyword=${encodeURIComponent(keyword)}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to search webinars');
    }
  },

  // Registration endpoints
  registerForWebinar: async (webinarId) => {
    try {
      const response = await api.post(`/webinars/${webinarId}/register`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to register for webinar');
    }
  },

  cancelRegistration: async (webinarId) => {
    try {
      const response = await api.delete(`/webinars/${webinarId}/register`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to cancel registration');
    }
  },

  getUserRegistrations: async () => {
    try {
      const response = await api.get('/registrations/user');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch user registrations');
    }
  },

  getWebinarRegistrations: async (webinarId) => {
    try {
      const response = await api.get(`/webinars/${webinarId}/registrations`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch webinar registrations');
    }
  },

  // Resource endpoints
  getWebinarResources: async (webinarId) => {
    try {
      const response = await api.get(`/webinars/${webinarId}/resources`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch resources');
    }
  },

  getPublicResources: async (webinarId) => {
    try {
      const response = await api.get(`/webinars/${webinarId}/resources/public`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch public resources');
    }
  },

  uploadResource: async (webinarId, formData) => {
    try {
      const response = await api.post(`/webinars/${webinarId}/resources`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to upload resource');
    }
  },

  createResourceLink: async (webinarId, resourceData) => {
    try {
      const response = await api.post(`/webinars/${webinarId}/resources/link`, resourceData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to create resource link');
    }
  },

  deleteResource: async (resourceId) => {
    try {
      await api.delete(`/resources/${resourceId}`);
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to delete resource');
    }
  },

  getDownloadUrl: async (resourceId) => {
    try {
      const response = await api.get(`/resources/${resourceId}/download`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to get download URL');
    }
  },

  // Admin endpoints
  getAllUsers: async () => {
    try {
      const response = await api.get('/admin/users');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch users');
    }
  },

  getAllRegistrations: async () => {
    try {
      const response = await api.get('/admin/registrations');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch registrations');
    }
  },

  getAllResources: async () => {
    try {
      const response = await api.get('/admin/resources');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch resources');
    }
  },

  updateUserRole: async (userId, role) => {
    try {
      const response = await api.put(`/admin/users/${userId}/role`, null, {
        params: { role },
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update user role');
    }
  },

  sendReminder: async (webinarId) => {
    try {
      await api.post(`/admin/send-reminder/${webinarId}`);
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to send reminder');
    }
  },

  // Admin management
  createAdmin: async (adminData) => {
    try {
      const response = await api.post('/admin/create', adminData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to create admin');
    }
  },

  // File upload
  uploadFile: async (formData) => {
    try {
      const response = await api.post('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to upload file');
    }
  },

  // User management
  deleteUser: async (userId) => {
    try {
      const response = await api.delete(`/users/${userId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to delete user');
    }
  },
};

export default authService;
