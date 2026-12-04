import { fetchApi } from './api';

export const schemeService = {
  getAllSchemes: async () => {
    return await fetchApi('/schemes/all');
  },

  getActiveSchemes: async () => {
    return await fetchApi('/schemes/active');
  },

  getSchemesByStatus: async (status) => {
    return await fetchApi(`/schemes/status/${encodeURIComponent(status)}`);
  },

  getSchemeById: async (schemeId) => {
    return await fetchApi(`/schemes/${encodeURIComponent(schemeId)}`);
  },

  createScheme: async (schemeData) => {
    return await fetchApi('/schemes/create', {
      method: 'POST',
      body: JSON.stringify(schemeData),
    });
  },

  updateScheme: async (schemeId, schemeData) => {
    return await fetchApi(`/schemes/${encodeURIComponent(schemeId)}/update`, {
      method: 'PUT',
      body: JSON.stringify(schemeData),
    });
  },

  deleteScheme: async (schemeId) => {
    return await fetchApi(`/schemes/del/${encodeURIComponent(schemeId)}`, {
      method: 'DELETE',
    });
  },
};
