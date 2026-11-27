import { fetchApi } from './api';

export const outletService = {
  // GET /api/outlets/getAll
  getAllOutlets: async () => {
    return await fetchApi('/outlets/getAll');
  },

  getVisibleOutlets: async () => {
    const query = new URLSearchParams({ limit: '500' }).toString();
    return await fetchApi(`/outlets/serach?${query}`);
  },

  getOutletById: async (outletId) => {
    return await fetchApi(`/outlets/id/${encodeURIComponent(outletId)}`);
  },

  getOutletByCode: async (outletCode) => {
    return await fetchApi(`/outlets/code/${encodeURIComponent(outletCode)}`);
  },

  getOutletsByBeatId: async (beatId) => {
    return await fetchApi(`/outlets/beat/${encodeURIComponent(beatId)}`);
  },

  // GET /api/outlets/id/{outletId}
  getOutletByOutletId: async (outletId) => {
    try {
      return await fetchApi(`/outlets/id/${encodeURIComponent(outletId)}`);
    } catch {
      return null;
    }
  },

  // GET /api/outlets/phn/{phoneNumber}
  getOutletByPhoneNumber: async (phoneNumber) => {
    try {
      return await fetchApi(`/outlets/phn/${encodeURIComponent(phoneNumber)}`);
    } catch {
      return null;
    }
  },

  // GET /api/outlets/email/{email}
  getOutletByEmail: async (email) => {
    try {
      return await fetchApi(`/outlets/email/${encodeURIComponent(email)}`);
    } catch {
      return null;
    }
  },

  // GET /api/outlets/{promoterId}
  getOutletsByPromoterId: async (promoterId) => {
    try {
      return await fetchApi(`/outlets/${encodeURIComponent(promoterId)}`);
    } catch {
      return [];
    }
  },

  // GET /api/outlets/list/{outletName}
  getOutletsByOutletName: async (outletName) => {
    try {
      return await fetchApi(`/outlets/list/${encodeURIComponent(outletName)}`);
    } catch {
      return [];
    }
  },

  // GET /api/outlets/tr/{territoryId}
  getOutletsByTerritoryId: async (territoryId) => {
    try {
      return await fetchApi(`/outlets/tr/${encodeURIComponent(territoryId)}`);
    } catch {
      return [];
    }
  },

  // GET /api/outlets/city/{city}
  getOutletsByCity: async (city) => {
    try {
      return await fetchApi(`/outlets/city/${encodeURIComponent(city)}`);
    } catch {
      return [];
    }
  },

  // GET /api/outlets/state/{state}
  getOutletsByState: async (state) => {
    try {
      return await fetchApi(`/outlets/state/${encodeURIComponent(state)}`);
    } catch {
      return [];
    }
  },

  // GET /api/outlets/type/{outletType}
  getOutletsByType: async (outletType) => {
    try {
      return await fetchApi(`/outlets/type/${encodeURIComponent(outletType)}`);
    } catch {
      return [];
    }
  },

  // GET /api/outlets/status/{outletStatus}
  getOutletsByStatus: async (outletStatus) => {
    try {
      return await fetchApi(`/outlets/status/${encodeURIComponent(outletStatus)}`);
    } catch {
      return [];
    }
  },

  // POST /api/outlets/create
  createOutlet: async (outletData) => {
    return await fetchApi('/outlets/create', {
      method: 'POST',
      body: JSON.stringify(outletData),
    });
  },

  // PUT /api/outlets/{outletId}
  updateOutlet: async (outletId, outletData) => {
    return await fetchApi(`/outlets/${encodeURIComponent(outletId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(outletData),
    });
  },

  // PATCH /api/outlets/update/{outletId}
  updateOutletStatus: async (outletId, outletData) => {
    return await fetchApi(`/outlets/update/${encodeURIComponent(outletId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(outletData),
    });
  },

  // DELETE /api/outlets/del/{outletId}
  deleteOutlet: async (outletId) => {
    return await fetchApi(`/outlets/del/${encodeURIComponent(outletId)}`, {
      method: 'DELETE',
    });
  },
};

export const getBeatOutletDetails = async (beat) => {
  const [linkedResult] = await Promise.allSettled([
    outletService.getOutletsByBeatId(beat.beatId),
  ]);
  const linkedOutlets = linkedResult.status === 'fulfilled' ? linkedResult.value : [];

  if (!Array.isArray(linkedOutlets)) {
    throw new Error('Backend returned an unexpected outlet list for this beat.');
  }
  if (linkedOutlets.some((outlet) => !outlet || typeof outlet !== 'object')) {
    throw new Error('Backend returned an invalid outlet entry for this beat.');
  }

  const beatReferences = (Array.isArray(beat.outletIds) ? beat.outletIds : [])
    .filter(Boolean)
    .filter((reference) => !linkedOutlets.some(
      (outlet) => outlet.id && outlet.outletCode === reference,
    ));
  const outletReferences = [...new Set([
    ...beatReferences,
    ...linkedOutlets.map((outlet) => outlet.id || outlet.outletCode).filter(Boolean),
  ])];
  const results = await Promise.allSettled(outletReferences.map((reference) => (
    /^OUT-\d+$/i.test(reference)
      ? outletService.getOutletByCode(reference)
      : outletService.getOutletById(reference)
  )));
  const failedReferences = results
    .map((result, index) => (
      result.status === 'rejected' || !result.value ? outletReferences[index] : null
    ))
    .filter(Boolean);
  const outlets = [...new Map(
    results
      .map((result, index) => result.status === 'fulfilled' && result.value
        ? [result.value.id || result.value.outletCode || outletReferences[index], result.value]
        : null)
      .filter(Boolean),
  ).values()];

  return {
    outlets,
    failedReferences,
    linkedLookupFailed: linkedResult.status === 'rejected',
  };
};
