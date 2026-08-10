import { fetchApi } from './api';

export const productService = {
  getAllProducts: async () => {
    return await fetchApi('/products/all');
  },

  getProductByProductId: async (productId) => {
    return await fetchApi(`/products/prId/${encodeURIComponent(productId)}`);
  },

  getProductByProductName: async (productName) => {
    return await fetchApi(`/products/name/${encodeURIComponent(productName)}`);
  },

  getProductBySkuCode: async (skuCode) => {
    return await fetchApi(`/products/code/${encodeURIComponent(skuCode)}`);
  },

  createProduct: async (productData) => {
    return await fetchApi('/products/create', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  },

  updateProduct: async (productId, productData) => {
    return await fetchApi(`/products/Id/${encodeURIComponent(productId)}`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    });
  },

  deleteProduct: async (productId) => {
    return await fetchApi(`/products/del/${encodeURIComponent(productId)}`, {
      method: 'DELETE',
    });
  },
};
