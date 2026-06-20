import axios from 'axios';
import { useAppStore } from '../store/useAppStore';

/**
 * Create a reusable, pre-configured Axios client.
 */
export const axiosClient = axios.create({
  // Use VITE_ env files if configured, otherwise fallback to local proxy gateway
  baseURL: (import.meta as any).env?.VITE_API_URL || '/api',
  timeout: 15000, // Reject connections taking longer than 15s
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

/**
 * --- Axios Outbound Request Interceptor ---
 * 
 * Why use this?
 * Instead of manually passing `{ headers: { Authorization: "Bearer ..." } }` 
 * to every single Axios query, we intercept outbound requests right before they leave, 
 * look up the token in our Zustand store, and inject it automatically.
 */
axiosClient.interceptors.request.use(
  (config) => {
    // 1. We query state from our Zustand store OUTSIDE of a React Component context
    // using `.getState()`. This is an extremely elegant feature of Zustand!
    const token = useAppStore.getState().token;

    // 2. If present, attach the formatted Authorization Header
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    // Forwards client configuration syntax errors or network blocks immediately
    return Promise.reject(error);
  }
);

/**
 * --- Axios Inbound Response Interceptor ---
 * 
 * Why use this?
 * - Single point of failure mapping: Decides how to act when backend APIs error.
 * - Modern Expired Token recovery: If the token dies with a 401 Authorization error,
 *   we intercept the failure, fetch a new access token via the Refresh Token, 
 *   and repeat the original query without the user seeing any flicker!
 */
axiosClient.interceptors.response.use(
  (response) => {
    // For standard correct requests (2xx statuses), pass the response straight back
    return response;
  },
  async (error) => {
    // Grab the exact configuration of our failed REST call
    const originalRequest = error.config;

    // If we receive a 401 Unauthorized status AND we haven't already retried this request once
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true; // Flag the request so we do not end up in an infinite loop

      try {
        const refreshToken = useAppStore.getState().refreshToken;
        if (!refreshToken) {
          throw new Error('Refresh token missing from store.');
        }

        // Call the authentication refresh endpoint in the background
        const res = await axios.post('/api/auth/refresh', { refreshToken });
        const { token: nextToken, refreshToken: nextRefresh } = res.data;

        // Fetch our active profile to preserve session states in Zustand
        const currentUser = useAppStore.getState().user;
        if (currentUser) {
          useAppStore.getState().login(currentUser, nextToken, nextRefresh);
        }

        // Update the authorization header of our original failed query and retry it
        originalRequest.headers.Authorization = `Bearer ${nextToken}`;
        return axiosClient(originalRequest);
      } catch (refreshErr) {
        // If the refresh token has expired as well, wipe state and force a clean logout
        console.warn('Authentication session expired. Logging out.');
        useAppStore.getState().logout();
        return Promise.reject(refreshErr);
      }
    }

    // Forward standard errors (e.g., 400 bad inputs, 500 server crashes) to the UI handler
    return Promise.reject(error);
  }
);
