import { fetchApi } from './api';

const toISODate = (d) => d.toISOString().split('T')[0];

const today = () => {
  const d = new Date();
  return toISODate(d);
};

const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return toISODate(d);
};

export const dashboardService = {
  getStats: (from, to) => {
    const params = new URLSearchParams();
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    return fetchApi(`/dashboard/stats?${params}`);
  },

  getOrders: (fromDate, toDate, status) => {
    const params = new URLSearchParams({ fromDate, toDate });
    if (status) params.set('status', status);
    return fetchApi(`/orders?${params}`);
  },

  getTeamOrders: (fromDate, toDate) => {
    const params = new URLSearchParams({ fromDate, toDate, page: '0', size: '500' });
    return fetchApi(`/orders/team/orders?${params}`);
  },

  getOutlets: () => fetchApi('/outlets/getAll'),

  getUsers: () => fetchApi('/users'),

  getVisits: (fromDate, toDate) => {
    const params = new URLSearchParams({ fromDate, toDate });
    return fetchApi(`/visits?${params}`);
  },

  getActivities: (fromDate, toDate) => {
    const params = new URLSearchParams({ fromDate, toDate, limit: '500' });
    return fetchApi(`/activities?${params}`);
  },

  today,
  daysAgo,
};
