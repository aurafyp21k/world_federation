import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  verify: () => api.get('/auth/verify'),
};

// User API
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  getUserById: (userId) => api.get(`/users/${userId}`),
  updateProfile: (data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (data[key] !== undefined && data[key] !== null) {
        formData.append(key, data[key]);
      }
    });
    return api.put('/users/profile', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getAllUsers: () => api.get('/users/all'),
};

// Notes API
export const notesAPI = {
  createNote: (formData) => {
    // formData is already a FormData object from CreateNote component
    return api.post('/notes', formData, {
      headers: { 
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  getPublicNotes: () => api.get('/notes/public'),
  getPrivateNotes: () => api.get('/notes/private'),
  getMyNotes: () => api.get('/notes/my-notes'),
  deleteNote: (id) => api.delete(`/notes/${id}`),
};

// Chat API
export const chatAPI = {
  getMessages: () => api.get('/chat/messages'),
  saveMessage: (message) => api.post('/chat/save', { message }),
};

// Gallery API
export const galleryAPI = {
  uploadImage: (formData) => {
    return api.post('/gallery', formData, {
      headers: { 
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  getImages: () => api.get('/gallery'),
  deleteImage: (id) => api.delete(`/gallery/${id}`),
};

export default api;

