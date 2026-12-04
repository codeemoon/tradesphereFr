import { fetchApi } from './api';

export const supplyChainService = {
  // Warehouses
  getWarehouses: async () => {
    return await fetchApi('/warehouses');
  },

  getWarehouseById: async (warehouseId) => {
    return await fetchApi(`/warehouses/${encodeURIComponent(warehouseId)}`);
  },

  createWarehouse: async (warehouseData) => {
    return await fetchApi('/warehouses', {
      method: 'POST',
      body: JSON.stringify(warehouseData),
    });
  },

  updateWarehouse: async (warehouseId, warehouseData) => {
    return await fetchApi(`/warehouses/${encodeURIComponent(warehouseId)}`, {
      method: 'PUT',
      body: JSON.stringify(warehouseData),
    });
  },

  deleteWarehouse: async (warehouseId) => {
    return await fetchApi(`/warehouses/${encodeURIComponent(warehouseId)}`, {
      method: 'DELETE',
    });
  },

  // Distributors
  getDistributors: async () => {
    return await fetchApi('/distributors');
  },

  getDistributorById: async (distributorId) => {
    return await fetchApi(`/distributors/${encodeURIComponent(distributorId)}`);
  },

  createDistributor: async (distributorData) => {
    return await fetchApi('/distributors', {
      method: 'POST',
      body: JSON.stringify(distributorData),
    });
  },

  updateDistributor: async (distributorId, distributorData) => {
    return await fetchApi(`/distributors/${encodeURIComponent(distributorId)}`, {
      method: 'PUT',
      body: JSON.stringify(distributorData),
    });
  },

  deleteDistributor: async (distributorId) => {
    return await fetchApi(`/distributors/${encodeURIComponent(distributorId)}`, {
      method: 'DELETE',
    });
  },
};
