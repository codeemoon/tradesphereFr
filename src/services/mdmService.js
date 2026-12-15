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

  startBulkUpload: async (entity, file, dryRun = true) => {
    const formData = new FormData();
    formData.append('file', file);
    const query = new URLSearchParams({ dryRun: String(Boolean(dryRun)) }).toString();
    return await fetchApi(`/mdm/bulk/${encodeURIComponent(entity)}/upload?${query}`, {
      method: 'POST',
      body: formData,
    });
  },

  getJobStatus: async (jobId) => {
    return await fetchApi(`/mdm/bulk/jobs/${encodeURIComponent(jobId)}`);
  },

  getJobHistory: async () => {
    return await fetchApi('/mdm/bulk/jobs');
  },

  downloadFailedRows: async (jobId) => {
    return await fetchApi(`/mdm/bulk/jobs/${encodeURIComponent(jobId)}/failed-rows`, {
      responseType: 'blob',
    });
  },

  startImportFromValidation: async (jobId) => {
    return await fetchApi(`/mdm/bulk/jobs/${encodeURIComponent(jobId)}/import`, {
      method: 'POST',
    });
  },
};
