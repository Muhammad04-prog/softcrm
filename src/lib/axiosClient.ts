import axios from 'axios';
import { useAppStore } from '../store/useAppStore';
import { toast } from 'sonner';


const BASE_URL = import.meta.env.VITE_API_BASE_URL as string || 'https://debt-ggcq.onrender.com';

export const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = useAppStore.getState().token;
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response) => {
    const method = response.config.method?.toUpperCase();
    if (method === 'POST' || method === 'PATCH' || method === 'PUT') {
      toast.success('Changes saved successfully.');
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const serverMsg = error.response?.data?.error || error.response?.data?.message;

    if (status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const { refreshToken, login, logout, user } = useAppStore.getState();
        if (!refreshToken) throw new Error('No refresh token');

        const res = await axios.post(`${BASE_URL}/api/auth/refresh`, { refreshToken });
        const newAccessToken = res.data.accessToken;
        const newRefreshToken = res.data.refreshToken || refreshToken;

        if (user) login(user, newAccessToken, newRefreshToken);

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        }
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        useAppStore.getState().logout();
        toast.error('Session expired. Please sign in again.');
        return Promise.reject(refreshError);
      }
    }

    if (status === 403) {
      toast.error('Access denied.');
    } else if (status === 404) {
      toast.error(serverMsg || 'Resource not found.');
    } else if (status === 422 || status === 400) {
      toast.error(serverMsg || 'Invalid request. Please check your input.');
    } else if (status && status >= 500) {
      toast.error('Server error. Please try again later.');
    } else if (!error.response) {
      toast.error('Network error. Check your connection.');
    } else {
      toast.error(serverMsg || `Request failed (${status}).`);
    }

    return Promise.reject(error);
  }
);
