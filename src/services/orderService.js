import { fetchApi } from './api';

export const orderService = {
  getOrders: async ({ fromDate, toDate, status }) => {
    const params = new URLSearchParams({ fromDate, toDate });
    if (status) params.set('status', status);
    return await fetchApi(`/orders?${params.toString()}`);
  },

  previewOrder: async (order) => {
    return await fetchApi('/orders/preview', {
      method: 'POST',
      body: JSON.stringify(order),
    });
  },

  createOrder: async (order) => {
    return await fetchApi('/orders/create', {
      method: 'POST',
      body: JSON.stringify(order),
    });
  },
};
