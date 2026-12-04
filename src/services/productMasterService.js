import { fetchApi } from './api';

export const productMasterService = {
  // Brands
  getBrands: async (status) => {
    const query = status ? `?${new URLSearchParams({ status }).toString()}` : '';
    return await fetchApi(`/brands${query}`);
  },

  createBrand: async (brandData) => {
    return await fetchApi('/brands', {
      method: 'POST',
      body: JSON.stringify(brandData),
    });
  },

  updateBrand: async (brandId, brandData) => {
    return await fetchApi(`/brands/${encodeURIComponent(brandId)}`, {
      method: 'PUT',
      body: JSON.stringify(brandData),
    });
  },

  deleteBrand: async (brandId) => {
    return await fetchApi(`/brands/${encodeURIComponent(brandId)}`, {
      method: 'DELETE',
    });
  },

  // Categories
  getCategories: async (status) => {
    const query = status ? `?${new URLSearchParams({ status }).toString()}` : '';
    return await fetchApi(`/categories${query}`);
  },

  createCategory: async (categoryData) => {
    return await fetchApi('/categories', {
      method: 'POST',
      body: JSON.stringify(categoryData),
    });
  },

  updateCategory: async (categoryId, categoryData) => {
    return await fetchApi(`/categories/${encodeURIComponent(categoryId)}`, {
      method: 'PUT',
      body: JSON.stringify(categoryData),
    });
  },

  deleteCategory: async (categoryId) => {
    return await fetchApi(`/categories/${encodeURIComponent(categoryId)}`, {
      method: 'DELETE',
    });
  },

  // Packagings
  getPackagings: async () => {
    return await fetchApi('/packagings');
  },

  createPackaging: async (packagingData) => {
    return await fetchApi('/packagings', {
      method: 'POST',
      body: JSON.stringify(packagingData),
    });
  },

  updatePackaging: async (id, packagingData) => {
    return await fetchApi(`/packagings/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(packagingData),
    });
  },

  deletePackaging: async (id) => {
    return await fetchApi(`/packagings/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};
