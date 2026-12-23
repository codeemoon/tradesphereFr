import { fetchApi } from './api';

const createQuery = (filters = {}) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  });
  return params.toString();
};

export const orderService = {
  getOrders: async ({ fromDate, toDate, status }) => {
    const params = new URLSearchParams({ fromDate, toDate });
    if (status) params.set('status', status);
    return await fetchApi(`/orders?${params.toString()}`);
  },

  getTeamMembers: async (filters) => {
    const query = createQuery(filters);
    return await fetchApi(`/orders/team/members${query ? `?${query}` : ''}`);
  },

  getTeamOrders: async (filters) => {
    const query = createQuery(filters);
    return await fetchApi(`/orders/team/orders${query ? `?${query}` : ''}`);
  },

  exportTeamOrders: async (filters) => {
    const query = createQuery(filters);
    return await fetchApi(`/orders/team/export${query ? `?${query}` : ''}`, {
      responseType: 'blob',
    });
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

  getOrderById: async (orderId) => {
    return await fetchApi(`/orders/${orderId}`);
  },

  // Adds to the amount already paid; the backend derives PENDING / PARTIAL / PAID from it.
  recordPayment: async (orderId, { amount, paymentMode, transactionReference }) => {
    return await fetchApi(`/orders/${encodeURIComponent(orderId)}/payments`, {
      method: 'POST',
      body: JSON.stringify({ amount, paymentMode, transactionReference }),
    });
  },

  updateOrderStatus: async (orderId, { status, remarks, cancellationReason }) => {
    return await fetchApi(`/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, remarks, cancellationReason }),
    });
  },
};
