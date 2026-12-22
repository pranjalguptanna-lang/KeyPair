import { api, setStoredToken } from './api.js';

/**
 * Auth & Email OTP API contracts matching /api/auth/* on the server.
 * Ready to connect directly to your Auth & OTP UI in Milestone 6.
 */
export async function getAuthStatus() {
  const { data } = await api.get('/auth/status');
  return data.data;
}

export async function registerUser(payload) {
  const { data } = await api.post('/auth/register', payload);
  if (data?.data?.token) setStoredToken(data.data.token);
  return data.data;
}

export async function loginUser(payload) {
  const { data } = await api.post('/auth/login', payload);
  if (data?.data?.token) setStoredToken(data.data.token);
  return data.data;
}

export async function logoutUser() {
  try {
    const { data } = await api.post('/auth/logout');
    return data.data;
  } finally {
    setStoredToken(null);
  }
}

export async function getCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data.data.user;
}

export async function verifyEmailOtp(payload) {
  const { data } = await api.post('/auth/verify-email-otp', payload);
  if (data?.data?.token) setStoredToken(data.data.token);
  return data.data;
}

export async function resendEmailOtp(payload) {
  const { data } = await api.post('/auth/resend-email-otp', payload);
  return data.data;
}

export async function requestPasswordReset(payload) {
  const { data } = await api.post('/auth/forgot-password', payload);
  return data.data;
}

export async function resetPasswordWithOtp(payload) {
  const { data } = await api.post('/auth/reset-password', payload);
  return data.data;
}
