import { fetchApi } from './api';

export const territoryService = {
  getAllTerritories: async () => {
    return await fetchApi('/territory/all');
  },

  createTerritory: async (territory) => {
    return await fetchApi('/territory/create', {
      method: 'POST',
      body: JSON.stringify(territory),
    });
  },
};
