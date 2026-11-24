import { fetchApi } from './api';

export const outletService = {
  // GET /api/outlets/all
  getAllOutlets: async () => {
    return await fetchApi('/outlets/all');
  },

  // GET /api/outlets/id/{outletId}
  getOutletByOutletId: async (outletId) => {
    try {
      return await fetchApi(`/outlets/id/${encodeURIComponent(outletId)}`);
    } catch {
      return null;
    }
  },

  // GET /api/outlets/phn/{phoneNumber}
  getOutletByPhoneNumber: async (phoneNumber) => {
    try {
      return await fetchApi(`/outlets/phn/${encodeURIComponent(phoneNumber)}`);
    } catch {
      return null;
    }
  },

  // GET /api/outlets/email/{email}
  getOutletByEmail: async (email) => {
    try {
      return await fetchApi(`/outlets/email/${encodeURIComponent(email)}`);
    } catch {
      return null;
    }
  },

  // GET /api/outlets/{promoterId}
  getOutletsByPromoterId: async (promoterId) => {
    try {
      return await fetchApi(`/outlets/${encodeURIComponent(promoterId)}`);
    } catch {
      return [];
    }
  },

  // GET /api/outlets/list/{outletName}
  getOutletsByOutletName: async (outletName) => {
    try {
      return await fetchApi(`/outlets/list/${encodeURIComponent(outletName)}`);
    } catch {
      return [];
    }
  },

  // GET /api/outlets/tr/{territoryId}
  getOutletsByTerritoryId: async (territoryId) => {
    try {
      return await fetchApi(`/outlets/tr/${encodeURIComponent(territoryId)}`);
    } catch {
      return [];
    }
  },

  // GET /api/outlets/city/{city}
  getOutletsByCity: async (city) => {
    try {
      return await fetchApi(`/outlets/city/${encodeURIComponent(city)}`);
    } catch {
      return [];
    }
  },

  // GET /api/outlets/state/{state}
  getOutletsByState: async (state) => {
    try {
      return await fetchApi(`/outlets/state/${encodeURIComponent(state)}`);
    } catch {
      return [];
    }
  },

  // GET /api/outlets/type/{outletType}
  getOutletsByType: async (outletType) => {
    try {
      return await fetchApi(`/outlets/type/${encodeURIComponent(outletType)}`);
    } catch {
      return [];
    }
  },

  // GET /api/outlets/status/{outletStatus}
  getOutletsByStatus: async (outletStatus) => {
    try {
      return await fetchApi(`/outlets/status/${encodeURIComponent(outletStatus)}`);
    } catch {
      return [];
    }
  },

  // POST /api/outlets/add
  createOutlet: async (outletData) => {
    return await fetchApi('/outlets/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(outletData),
    });
  },

  // PUT /api/outlets/{outletId}
  updateOutlet: async (outletId, outletData) => {
    return await fetchApi(`/outlets/${encodeURIComponent(outletId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(outletData),
    });
  },

  // PATCH /api/outlets/update/{outletId}
  updateOutletStatus: async (outletId, outletData) => {
    return await fetchApi(`/outlets/update/${encodeURIComponent(outletId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(outletData),
    });
  },

  // DELETE /api/outlets/del/{outletId}
  deleteOutlet: async (outletId) => {
    return await fetchApi(`/outlets/del/${encodeURIComponent(outletId)}`, {
      method: 'DELETE',
    });
  },
};
