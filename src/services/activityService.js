import { fetchApi } from './api';

const post = (path, body) => fetchApi(path, { method: 'POST', body: JSON.stringify(body) });
const pathFor = (activityId) => `/activities/${encodeURIComponent(activityId)}`;

export const activityService = {
  // GET /api/activities: the backend returns at most 500, limited to the caller and the people below them
  searchActivities: async (filters = {}) => {
    const params = new URLSearchParams({ limit: '500' });
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    return await fetchApi(`/activities?${params}`);
  },

  getActivity: async (activityId) => await fetchApi(pathFor(activityId)),

  planActivity: async (plan) => await post('/activities/plan', plan),

  // Plans waiting for the caller's approval, from today onwards
  getPlanApprovals: async () => await fetchApi('/activities/plan-approvals'),

  // approved = false sends the plan back; remarks are then required
  reviewPlan: async (activityId, approved, remarks) => await fetchApi(`${pathFor(activityId)}/approve-plan`, {
    method: 'PATCH',
    body: JSON.stringify({ approved, remarks }),
  }),

  startActivity: async (activityId, location) => await post(`${pathFor(activityId)}/start`, location),

  completeActivity: async (activityId, details) => await post(`${pathFor(activityId)}/complete`, details),

  cancelActivity: async (activityId, reason) => await post(`${pathFor(activityId)}/cancel`, { reason }),

  updateActivity: async (activityId, details) => await fetchApi(pathFor(activityId), {
    method: 'PUT',
    body: JSON.stringify(details),
  }),

  reviewActivity: async (activityId, status, remarks) => await fetchApi(`${pathFor(activityId)}/review`, {
    method: 'PATCH',
    body: JSON.stringify({ status, remarks }),
  }),

  // Customers without a sale or order (those are in activity.products); managers get masked mobile numbers
  getCustomers: async (activityId) => await fetchApi(`${pathFor(activityId)}/leads`),

  addCustomer: async (activityId, customer) => await post(`${pathFor(activityId)}/leads`, { leads: [customer] }),

  // The only change the backend allows is ORDER_PLACED -> DELIVERED, by the person who recorded the order
  markDelivered: async (activityId, leadNumber) => await fetchApi(
    `${pathFor(activityId)}/leads/${encodeURIComponent(leadNumber)}/outcome`,
    { method: 'PATCH', body: JSON.stringify({ outcome: 'DELIVERED' }) },
  ),

  // The same for one product of the order; returns the whole activity
  markProductDelivered: async (activityId, leadNumber, skuCode) => await fetchApi(`${pathFor(activityId)}/products/outcome`, {
    method: 'PATCH',
    body: JSON.stringify({ leadNumber, skuCode, outcome: 'DELIVERED' }),
  }),

  // The backend accepts activity photos only from the VISIT_IMAGES folder
  uploadPhotos: async (files) => {
    const uploaded = await Promise.all(files.map((file) => {
      const formData = new FormData();
      formData.append('file', file);
      return fetchApi('/media/upload?folder=VISIT_IMAGES', { method: 'POST', body: formData });
    }));
    if (uploaded.some((photo) => !photo?.fileId)) {
      throw new Error('The image service did not return a photo file ID.');
    }
    return uploaded.map((photo) => photo.fileId);
  },
};
