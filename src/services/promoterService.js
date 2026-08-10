import { fetchApi } from './api';

export const promoterService = {
  getAllPromoters: async () => {
    return await fetchApi('/promoters/all');
  },

  getPromoterById: async (promoterId) => {
    return await fetchApi(`/promoters/prmId/${encodeURIComponent(promoterId)}`);
  },

  getPromoterByPhoneNumber: async (phoneNumber) => {
    return await fetchApi(`/promoters/number/${encodeURIComponent(phoneNumber)}`);
  },

  getPromoterByEmail: async (email) => {
    return await fetchApi(`/promoters/email/${encodeURIComponent(email)}`);
  },

  getPromoterByTerritory: async (territoryId) => {
    return await fetchApi(`/promoters/territory/${encodeURIComponent(territoryId)}`);
  },

  getPromoterByStatus: async (status) => {
    return await fetchApi(`/promoters/status/${encodeURIComponent(status)}`);
  },

  createPromoter: async (promoterData) => {
    return await fetchApi('/promoters/create', {
      method: 'POST',
      body: JSON.stringify(promoterData),
    });
  },

  updatePromoter: async (promoterId, promoterData) => {
    return await fetchApi(`/promoters/update/${encodeURIComponent(promoterId)}`, {
      method: 'PUT',
      body: JSON.stringify(promoterData),
    });
  },

  deletePromoter: async (promoterId) => {
    return await fetchApi(`/promoters/del/${encodeURIComponent(promoterId)}`, {
      method: 'DELETE',
    });
  },
};
