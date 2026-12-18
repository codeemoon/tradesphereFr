import { fetchApi } from './api';

export const beatService = {
  getAllBeats: async () => {
    return await fetchApi('/beats/all');
  },

  getMyBeats: async () => {
    return await fetchApi('/beats/my');
  },

  getAssignableBeats: async () => {
    return await fetchApi('/beats/assignable');
  },

  getAssignableUsers: async () => {
    return await fetchApi('/beats/assignable-users');
  },

  assignBeat: async (beatId, userId) => {
    return await fetchApi(`/beats/assign/${encodeURIComponent(beatId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ userId }),
    });
  },

  unassignBeat: async (beatId, userId) => {
    return await fetchApi(`/beats/assign/${encodeURIComponent(beatId)}/${encodeURIComponent(userId)}`, {
      method: 'DELETE',
    });
  },

  createBeat: async (beat) => {
    return await fetchApi('/beats/create', {
      method: 'POST',
      body: JSON.stringify(beat),
    });
  },

  updateBeat: async (beatId, beat) => {
    return await fetchApi(`/beats/update/${encodeURIComponent(beatId)}`, {
      method: 'PUT',
      body: JSON.stringify(beat),
    });
  },

  deleteBeat: async (beatId) => {
    const query = new URLSearchParams({ beatId }).toString();
    return await fetchApi(`/beats/delete?${query}`, {
      method: 'DELETE',
    });
  },

  getTerritories: async () => {
    return await fetchApi('/territory/all');
  },

  getActiveOutletsByTerritory: async (territoryId) => {
    const query = new URLSearchParams({
      territoryId,
      status: 'ACTIVE',
      limit: '500',
    }).toString();
    return await fetchApi(`/outlets/search?${query}`);
  },
};
