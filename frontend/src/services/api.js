import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Configure axios defaults
axios.defaults.timeout = 10000;

// Create axios instance with default config
const api = axios.create({
  baseURL: API,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add request interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

// Tracks API
export const tracksAPI = {
  getAll: async (params = {}) => {
    const response = await api.get('/tracks', { params });
    return response.data;
  },
  
  getFeatured: async (limit = 5) => {
    const response = await api.get('/tracks/featured', { params: { limit } });
    return response.data;
  },
  
  getRecent: async (userId = 'default-user', limit = 10) => {
    const response = await api.get('/tracks/recent', { 
      params: { userId, limit } 
    });
    return response.data;
  },
  
  getById: async (trackId) => {
    const response = await api.get(`/tracks/${trackId}`);
    return response.data;
  },
  
  create: async (trackData, userId = 'default-user') => {
    const response = await api.post('/tracks', trackData, {
      params: { userId }
    });
    return response.data;
  },
  
  update: async (trackId, trackData) => {
    const response = await api.put(`/tracks/${trackId}`, trackData);
    return response.data;
  },
  
  delete: async (trackId) => {
    const response = await api.delete(`/tracks/${trackId}`);
    return response.data;
  },
  
  toggleLike: async (trackId, userId = 'default-user') => {
    const response = await api.post(`/tracks/${trackId}/like`, { userId });
    return response.data;
  },
  
  recordPlay: async (trackId, userId = 'default-user') => {
    const response = await api.post(`/tracks/${trackId}/play`, {}, {
      params: { userId }
    });
    return response.data;
  },
  
  search: async (query, limit = 20) => {
    const response = await api.get('/tracks/search/', {
      params: { q: query, limit }
    });
    return response.data;
  }
};

// Genres API
export const genresAPI = {
  getAll: async () => {
    const response = await api.get('/genres');
    return response.data;
  },
  
  getTracks: async (genreId, limit = 50) => {
    const response = await api.get(`/genres/${genreId}/tracks`, {
      params: { limit }
    });
    return response.data;
  },
  
  getTracksByName: async (genreName, limit = 50) => {
    const response = await api.get(`/genres/name/${genreName}/tracks`, {
      params: { limit }
    });
    return response.data;
  }
};

// Playlists API
export const playlistsAPI = {
  getAll: async (userId = 'default-user') => {
    const response = await api.get('/playlists', {
      params: { userId }
    });
    return response.data;
  },
  
  getPublic: async (limit = 20) => {
    const response = await api.get('/playlists/public', {
      params: { limit }
    });
    return response.data;
  },
  
  getById: async (playlistId) => {
    const response = await api.get(`/playlists/${playlistId}`);
    return response.data;
  },
  
  getTracks: async (playlistId) => {
    const response = await api.get(`/playlists/${playlistId}/tracks`);
    return response.data;
  },
  
  create: async (playlistData, userId = 'default-user') => {
    const response = await api.post('/playlists', playlistData, {
      params: { userId }
    });
    return response.data;
  },
  
  update: async (playlistId, playlistData) => {
    const response = await api.put(`/playlists/${playlistId}`, playlistData);
    return response.data;
  },
  
  delete: async (playlistId) => {
    const response = await api.delete(`/playlists/${playlistId}`);
    return response.data;
  },
  
  addTrack: async (playlistId, trackId) => {
    const response = await api.post(`/playlists/${playlistId}/tracks/${trackId}`);
    return response.data;
  },
  
  removeTrack: async (playlistId, trackId) => {
    const response = await api.delete(`/playlists/${playlistId}/tracks/${trackId}`);
    return response.data;
  }
};

// Generation API
export const generateAPI = {
  getGenerators: async () => {
    const response = await api.get('/generate/generators');
    return response.data;
  },
  
  createRequest: async (requestData, userId = 'default-user') => {
    const response = await api.post('/generate', requestData, {
      params: { userId }
    });
    return response.data;
  },
  
  getStatus: async (generationId) => {
    const response = await api.get(`/generate/${generationId}`);
    return response.data;
  },
  
  getHistory: async (userId = 'default-user', limit = 20) => {
    const response = await api.get('/generate/history/', {
      params: { userId, limit }
    });
    return response.data;
  }
};

// Helper function to handle API errors
export const handleAPIError = (error, defaultMessage = 'Ha ocurrido un error') => {
  if (error.response) {
    // Server responded with error status
    return error.response.data?.detail || error.response.data?.message || defaultMessage;
  } else if (error.request) {
    // Request was made but no response received
    return 'No se pudo conectar con el servidor';
  } else {
    // Something happened in setting up the request
    return error.message || defaultMessage;
  }
};

export default api;