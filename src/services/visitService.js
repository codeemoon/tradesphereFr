import { fetchApi } from './api';

export const visitService = {
  getVisitsForDate: async (date) => {
    const query = new URLSearchParams({ fromDate: date, toDate: date }).toString();
    return await fetchApi(`/visits?${query}`);
  },

  getReservedOutletCodes: async (beatId, date) => {
    const query = new URLSearchParams({ date }).toString();
    return await fetchApi(`/visits/beats/${encodeURIComponent(beatId)}/reserved-outlets?${query}`);
  },

  getVisitorAttendance: async ({ fromDate, toDate, status, page, size }) => {
    const params = new URLSearchParams({ fromDate, toDate, page: String(page), size: String(size) });
    if (status) params.set('status', status);
    return await fetchApi(`/visits/admin/attendance?${params.toString()}`);
  },

  planVisits: async (plan) => {
    return await fetchApi('/visits/plan', {
      method: 'POST',
      body: JSON.stringify(plan),
    });
  },

  uploadCheckInPhoto: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return await fetchApi('/media/upload?folder=VISIT_IMAGES', {
      method: 'POST',
      body: formData,
    });
  },

  checkIn: async (checkIn) => {
    return await fetchApi('/visits/check-in', {
      method: 'POST',
      body: JSON.stringify(checkIn),
    });
  },

  checkOut: async (visitId, checkOut) => {
    return await fetchApi(`/visits/${encodeURIComponent(visitId)}/check-out`, {
      method: 'POST',
      body: JSON.stringify(checkOut),
    });
  },
};
