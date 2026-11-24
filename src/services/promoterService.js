import { fetchApi } from './api';

const mapUserToPromoter = (p) => {
  if (!p) return null;
  return {
    ...p,
    promoterId: p.id,
    promoterName: p.fullName || p.userName || 'Unnamed Promoter',
  };
};

export const promoterService = {
  getAllPromoters: async () => {
    try {
      const list = await fetchApi('/users?role=PROMOTER');
      if (!Array.isArray(list)) return [];
      return list.map(mapUserToPromoter);
    } catch {
      return [];
    }
  },

  getPromoterById: async (promoterId) => {
    try {
      const result = await fetchApi(`/users/${encodeURIComponent(promoterId)}`);
      return mapUserToPromoter(result);
    } catch {
      return null;
    }
  },

  getPromoterByPhoneNumber: async (phoneNumber) => {
    try {
      const list = await fetchApi(`/users?role=PROMOTER&keyword=${encodeURIComponent(phoneNumber)}`);
      if (!Array.isArray(list) || list.length === 0) return null;
      return mapUserToPromoter(list[0]);
    } catch {
      return null;
    }
  },

  getPromoterByEmail: async (email) => {
    try {
      const list = await fetchApi(`/users?role=PROMOTER&keyword=${encodeURIComponent(email)}`);
      if (!Array.isArray(list) || list.length === 0) return null;
      return mapUserToPromoter(list[0]);
    } catch {
      return null;
    }
  },

  getPromoterByTerritory: async (territoryId) => {
    try {
      const list = await fetchApi(`/users?role=PROMOTER`);
      if (!Array.isArray(list)) return [];
      return list.map(mapUserToPromoter);
    } catch {
      return [];
    }
  },

  getPromoterByStatus: async (status) => {
    try {
      const list = await fetchApi(`/users?role=PROMOTER&status=${encodeURIComponent(status)}`);
      if (!Array.isArray(list)) return [];
      return list.map(mapUserToPromoter);
    } catch {
      return [];
    }
  },

  createPromoter: async (promoterData) => {
    return await fetchApi('/users/create', {
      method: 'POST',
      body: JSON.stringify({
        ...promoterData,
        role: 'PROMOTER',
      }),
    });
  },

  updatePromoter: async (promoterId, promoterData) => {
    return await fetchApi(`/users/${encodeURIComponent(promoterId)}`, {
      method: 'PUT',
      body: JSON.stringify(promoterData),
    });
  },

  deletePromoter: async (promoterId) => {
    return await fetchApi(`/users/${encodeURIComponent(promoterId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'DEACTIVATED', statusReason: 'Deactivated via dashboard' }),
    });
  },
};
