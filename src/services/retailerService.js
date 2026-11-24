import { fetchApi } from './api';

export const retailerService = {
  // GET /api/retailers/all
  getAllRetailers: async () => {
    return await fetchApi('/retailers/all');
  },

  // GET /api/retailers/rtId/{retailerId}
  getRetailerByRetailerId: async (retailerId) => {
    return await fetchApi(`/retailers/rtId/${encodeURIComponent(retailerId)}`);
  },

  // GET /api/retailers/phn/{phoneNumber}
  getRetailerByPhoneNumber: async (phoneNumber) => {
    return await fetchApi(`/retailers/phn/${encodeURIComponent(phoneNumber)}`);
  },

  // GET /api/retailers/byName/{retailerName}
  getRetailerByRetailerName: async (retailerName) => {
    try {
      return await fetchApi(`/retailers/byName/${encodeURIComponent(retailerName)}`);
    } catch {
      return null;
    }
  },

  // GET /api/retailers/city/{city}
  getRetailerByCity: async (city) => {
    try {
      return await fetchApi(`/retailers/city/${encodeURIComponent(city)}`);
    } catch {
      return [];
    }
  },

  // GET /api/retailers/state/{state}
  getRetailerByState: async (state) => {
    try {
      return await fetchApi(`/retailers/state/${encodeURIComponent(state)}`);
    } catch {
      return [];
    }
  },

  // GET /api/retailers/user/{userName}
  getRetailerByUserName: async (userName) => {
    try {
      return await fetchApi(`/retailers/user/${encodeURIComponent(userName)}`);
    } catch {
      return [];
    }
  },

  // GET /api/retailers/shop/{shopName}
  getRetailerByShopName: async (shopName) => {
    try {
      return await fetchApi(`/retailers/byName/${encodeURIComponent(shopName)}`);
    } catch {
      return [];
    }
  },

  // GET /api/retailers/owner/{ownerName}
  getRetailerByOwnerName: async (ownerName) => {
    try {
      return await fetchApi(`/retailers/owner/${encodeURIComponent(ownerName)}`);
    } catch {
      return [];
    }
  },

  // GET /api/retailers/email/{email}
  getRetailerByEmail: async (email) => {
    try {
      return await fetchApi(`/retailers/email/${encodeURIComponent(email)}`);
    } catch {
      return [];
    }
  },

  // GET /api/retailers/territory/{territoryId}
  getRetailerByTerritory: async (territoryId) => {
    try {
      return await fetchApi(`/retailers/territory/${encodeURIComponent(territoryId)}`);
    } catch {
      return [];
    }
  },

  // GET /api/retailers/status/{retailerStatus}
  getRetailerByStatus: async (retailerStatus) => {
    try {
      return await fetchApi(`/retailers/status/${encodeURIComponent(retailerStatus)}`);
    } catch {
      return [];
    }
  },

  // GET /api/retailers/rt/{promoterId}
  getRetailersByPromoterId: async (promoterId) => {
    try {
      return await fetchApi(`/retailers/rt/${encodeURIComponent(promoterId)}`);
    } catch {
      return [];
    }
  },

  // POST /api/retailers/create
  createRetailer: async (retailerData) => {
    return await fetchApi('/retailers/create', {
      method: 'POST',
      body: JSON.stringify(retailerData),
    });
  },

  // PUT /api/retailers/{retailerId}
  updateRetailer: async (retailerId, retailerData) => {
    return await fetchApi(`/retailers/${encodeURIComponent(retailerId)}`, {
      method: 'PUT',
      body: JSON.stringify(retailerData),
    });
  },

  // PATCH /api/retailers/assign/{retailerId}
  assignRetailer: async (retailerId, retailerData) => {
    return await fetchApi(`/retailers/assign/${encodeURIComponent(retailerId)}`, {
      method: 'PATCH',
      body: JSON.stringify(retailerData),
    });
  },

  // PATCH /api/retailers/status/{retailerId}
  updateRetailerStatus: async (retailerId, retailerData) => {
    return await fetchApi(`/retailers/status/${encodeURIComponent(retailerId)}`, {
      method: 'PATCH',
      body: JSON.stringify(retailerData),
    });
  },

  // DELETE /api/retailers/del/{retailerId}
  deleteRetailer: async (retailerId) => {
    return await fetchApi(`/retailers/del/${encodeURIComponent(retailerId)}`, {
      method: 'DELETE',
    });
  },
};


