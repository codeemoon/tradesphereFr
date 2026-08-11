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

  // GET /api/retailers/city/{city}
  getRetailerByCity: async (city) => {
    return await fetchApi(`/retailers/city/${encodeURIComponent(city)}`);
  },

  // GET /api/retailers/state/{state}
  getRetailerByState: async (state) => {
    return await fetchApi(`/retailers/state/${encodeURIComponent(state)}`);
  },

  // GET /api/retailers/user/{userName}
  getRetailerByUserName: async (userName) => {
    return await fetchApi(`/retailers/user/${encodeURIComponent(userName)}`);
  },

  // GET /api/retailers/shop/{shopName}
  getRetailerByShopName: async (shopName) => {
    return await fetchApi(`/retailers/shop/${encodeURIComponent(shopName)}`);
  },

  // GET /api/retailers/owner/{ownerName}
  getRetailerByOwnerName: async (ownerName) => {
    return await fetchApi(`/retailers/owner/${encodeURIComponent(ownerName)}`);
  },

  // GET /api/retailers/email/{email}
  getRetailerByEmail: async (email) => {
    return await fetchApi(`/retailers/email/${encodeURIComponent(email)}`);
  },

  // GET /api/retailers/territory/{territoryId}
  getRetailerByTerritory: async (territoryId) => {
    return await fetchApi(`/retailers/territory/${encodeURIComponent(territoryId)}`);
  },

  // GET /api/retailers/status/{retailerStatus}
  getRetailerByStatus: async (retailerStatus) => {
    return await fetchApi(`/retailers/status/${encodeURIComponent(retailerStatus)}`);
  },

  // GET /api/retailers/rt/{promoterId}
  getRetailersByPromoterId: async (promoterId) => {
    return await fetchApi(`/retailers/rt/${encodeURIComponent(promoterId)}`);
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

