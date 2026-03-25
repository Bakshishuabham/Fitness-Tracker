import axios from 'axios';

/**
 * Industry-Grade Axios Configuration
 * 1. Base URL points to the backend API.
 * 2. withCredentials: true ensures HttpOnly cookies (JWT) are sent.
 * 3. Interceptors handle global error states (like 401 Unauthorized).
 */
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true, // Crucial for Secure HttpOnly Cookie storage
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Add specific headers if needed before the request is sent
axiosInstance.interceptors.request.use(
  (config) => {
    // You can add a Bearer token here if not using HttpOnly cookies
    // const token = localStorage.getItem('token');
    // if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Handle global errors (e.g., token expired)
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const originalRequest = error.config;

    // If the error is 401 (Unauthorized) and we haven't retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      // Logout logic: Redirect to login or refresh token
      console.error('Session expired. Redirecting to login...');
      window.location.href = '/login';
    }

    // Handle Rate Limiting (Express-Rate-Limit integration)
    if (error.response?.status === 429) {
      alert('Too many requests. Please slow down.');
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;