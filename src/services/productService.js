import { fetchApi } from './api';

export const productService = {
  getAllProducts: async () => {
    return await fetchApi('/products/all');
  },

  getProductByProductId: async (productId) => {
    return await fetchApi(`/products/details/${encodeURIComponent(productId)}`);
  },

  getProductByProductName: async (productName) => {
    try {
      return await fetchApi(`/products/name/${encodeURIComponent(productName)}`);
    } catch {
      return null;
    }
  },

  getProductBySkuCode: async (skuCode) => {
    try {
      return await fetchApi(`/products/code/${encodeURIComponent(skuCode)}`);
    } catch {
      return null;
    }
  },

  createProduct: async (productData) => {
    return await fetchApi('/products/create', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  },

  updateProduct: async (productId, productData) => {
    return await fetchApi(`/products/update/${encodeURIComponent(productId)}`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    });
  },

  deleteProduct: async (skuCode) => {
    return await fetchApi(`/products/delete/${encodeURIComponent(skuCode)}`, {
      method: 'DELETE',
    });
  },

  updateProductPrice: async (productId, priceData) => {
    return await fetchApi(`/products/price/${encodeURIComponent(productId)}`, {
      method: 'PATCH',
      body: JSON.stringify(priceData),
    });
  },
};
