import axios from 'axios';

const rawBaseURL = (import.meta.env.VITE_API_BASE_URL || '/api').trim().replace(/\/+$/, '');
const baseURL = rawBaseURL === '/api' || rawBaseURL.endsWith('/api') ? rawBaseURL : `${rawBaseURL}/api`;

const TOKEN_STORAGE_KEY = 'keypair_auth_token';

export function getStoredToken() {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY) || null;
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export const api = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Send Bearer token automatically so login stays active even when mobile browsers block cross-site cookies.
api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Normalized API error returned by the response interceptor.
 */
export function normalizeApiError(error) {
  if (error?.response) {
    const payload = error.response.data;
    const serverError = payload?.error;
    return {
      status: error.response.status,
      code: serverError?.code || 'HTTP_ERROR',
      message: serverError?.message || error.message || 'Request failed',
      details: serverError?.details,
      raw: error,
    };
  }

  if (error?.request) {
    return {
      status: 0,
      code: 'NETWORK_ERROR',
      message: 'Unable to reach the server. Please verify the API is running.',
      details: undefined,
      raw: error,
    };
  }

  return {
    status: 0,
    code: 'CLIENT_ERROR',
    message: error?.message || 'Unexpected error occurred',
    details: undefined,
    raw: error,
  };
}

api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(normalizeApiError(error))
);

export async function checkApiHealth() {
  const { data } = await api.get('/health');
  return data.data;
}

export default api;
