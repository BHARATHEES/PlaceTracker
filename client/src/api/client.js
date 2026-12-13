import axios from 'axios';

// Single Axios instance. Auth rides on the HttpOnly `pt_session` cookie,
// so every request must send credentials; no token is stored client-side.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
});

// Event hook registered by AuthContext so the interceptor can clear state.
let onUnauthorized = null;
export function setOnUnauthorized(handler) {
  onUnauthorized = handler;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';

    // Never redirect-loop on the bootstrap probe or the login attempt itself.
    const isAuthProbe = url.includes('/auth/me');
    const isLogin = url.includes('/auth/login');

    if (status === 401 && !isAuthProbe && !isLogin) {
      if (onUnauthorized) onUnauthorized();
      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    }

    return Promise.reject(error);
  },
);

// Normalise backend error shapes into a readable message (+ validation details).
export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const apiError = error?.response?.data?.error;
  if (apiError?.message) return apiError.message;

  if (Array.isArray(apiError?.details) && apiError.details.length > 0) {
    return apiError.details.map((d) => d.msg || d.message).filter(Boolean).join(', ');
  }

  if (error?.response) return `Request failed (${error.response.status}).`;
  return fallback;
}

export function getValidationDetails(error) {
  const details = error?.response?.data?.error?.details;
  return Array.isArray(details) ? details : [];
}

export default api;
