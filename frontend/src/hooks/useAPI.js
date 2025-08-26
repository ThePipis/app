import { useState, useEffect, useCallback } from 'react';
import { handleAPIError } from '../services/api';

// Custom hook for API calls with loading and error states
export const useAPI = (apiCall, dependencies = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await apiCall();
      setData(result);
    } catch (err) {
      setError(handleAPIError(err));
    } finally {
      setLoading(false);
    }
  }, dependencies);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
};

// Hook for API mutations (POST, PUT, DELETE)
export const useMutation = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const mutate = useCallback(async (apiCall) => {
    try {
      setLoading(true);
      setError(null);
      const result = await apiCall();
      return result;
    } catch (err) {
      const errorMessage = handleAPIError(err);
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  return { mutate, loading, error };
};

// Hook for tracks data
export const useTracks = (params = {}) => {
  const { tracksAPI } = require('../services/api');
  return useAPI(() => tracksAPI.getAll(params), [JSON.stringify(params)]);
};

// Hook for featured tracks
export const useFeaturedTracks = (limit = 5) => {
  const { tracksAPI } = require('../services/api');
  return useAPI(() => tracksAPI.getFeatured(limit), [limit]);
};

// Hook for recent tracks
export const useRecentTracks = (userId = 'default-user', limit = 10) => {
  const { tracksAPI } = require('../services/api');
  return useAPI(() => tracksAPI.getRecent(userId, limit), [userId, limit]);
};

// Hook for genres
export const useGenres = () => {
  const { genresAPI } = require('../services/api');
  return useAPI(() => genresAPI.getAll(), []);
};

// Hook for playlists
export const usePlaylists = (userId = 'default-user') => {
  const { playlistsAPI } = require('../services/api');
  return useAPI(() => playlistsAPI.getAll(userId), [userId]);
};

// Hook for AI generators
export const useAIGenerators = () => {
  const { generateAPI } = require('../services/api');
  return useAPI(() => generateAPI.getGenerators(), []);
};