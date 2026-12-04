import { fetchApi } from './api';

export const mdmService = {
  downloadTemplate: async (entity) => {
    return await fetchApi(`/mdm/templates/${encodeURIComponent(entity)}`, {
      responseType: 'blob',
    });
  },

  uploadFile: async (entity, file, dryRun = true) => {
    const formData = new FormData();
    formData.append('file', file);
    const query = new URLSearchParams({ dryRun: String(Boolean(dryRun)) }).toString();
    return await fetchApi(`/mdm/${encodeURIComponent(entity)}/upload?${query}`, {
      method: 'POST',
      body: formData,
    });
  },
};
