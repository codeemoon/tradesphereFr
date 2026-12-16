import { fetchApi } from './api';

const getDeviceId = () => {
  const existing = localStorage.getItem('deviceId');
  if (existing) return existing;
  const generated = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  localStorage.setItem('deviceId', generated);
  return generated;
};

const getDeviceName = () => navigator.userAgent.slice(0, 100);

export const authService = {
  getMyProfile: async () => {
    return await fetchApi('/auth/me');
  },

  login: async (userNameOrEmail, password) => {
    const data = await fetchApi('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        username: userNameOrEmail,
        password: password,
        deviceId: getDeviceId(),
        deviceName: getDeviceName(),
      }),
    });

    if (data.accessToken) {
      localStorage.setItem('accessToken', data.accessToken);
      if (data.mustChangePassword) {
        localStorage.removeItem('user');
      } else {
        localStorage.setItem('user', JSON.stringify(data));
      }
    }
    return data;
  },

  forgotPassword: async (username) => {
    return await fetchApi('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ username }),
    });
  },

  resetPassword: async ({ username, code, newPassword }) => {
    return await fetchApi('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ username, code, newPassword }),
    });
  },

  changePassword: async ({ currentPassword, newPassword, confirmPassword }) => {
    const data = await fetchApi('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({
        currentPassword,
        newPassword,
        confirmPassword,
        deviceId: getDeviceId(),
        deviceName: getDeviceName(),
      }),
    });

    if (data.accessToken) {
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('user', JSON.stringify(data));
    }
    return data;
  },

  logout: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },

  updateProfile: async (data) => {
    return await fetchApi('/auth/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  uploadMedia: async (file, folder = 'PROFILE_PICTURE') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    return await fetchApi('/media/upload', {
      method: 'POST',
      body: formData,
    });
  },

  getToken: () => localStorage.getItem('accessToken'),
};
