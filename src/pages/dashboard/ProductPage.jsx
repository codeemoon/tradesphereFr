import React, { useEffect, useMemo, useState } from 'react';
import { productService } from '../../services/productService';
import ProductTable from '../../components/products/ProductTable';
import ProductFilterBar from '../../components/products/ProductFilterBar';
import ProductModal from '../../components/products/ProductModal';
import ProductDeleteConfirmModal from '../../components/products/ProductDeleteConfirmModal';
import ProductViewModal from '../../components/products/ProductViewModal';
import { AlertCircle, RefreshCw, PlusSquare } from 'lucide-react';

export default function ProductPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [searchMode, setSearchMode] = useState('ID');
  const [viewMode, setViewMode] = useState('table');
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [productActionLoading, setProductActionLoading] = useState(false);
  const [isDeleteProductModalOpen, setIsDeleteProductModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [isProductViewOpen, setIsProductViewOpen] = useState(false);
  const [productToView, setProductToView] = useState(null);

  const fetchProducts = async () => {
    setLoading(true);
    setErrorMsg('');

    try {
      const data = await productService.getAllProducts();
      setProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch products:', error);
      setErrorMsg(error.message || 'Unable to load products from backend.');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleOpenAddProduct = () => {
    setSelectedProduct(null);
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = (product) => {
    setSelectedProduct(product);
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (productData) => {
    setProductActionLoading(true);
    try {
      if (selectedProduct) {
        await productService.updateProduct(selectedProduct.productId || selectedProduct.id, productData);
      } else {
        await productService.createProduct(productData);
      }
      setIsProductModalOpen(false);
      setSelectedProduct(null);
      await fetchProducts();
    } catch (error) {
      throw error;
    } finally {
      setProductActionLoading(false);
    }
  };

  const handleOpenDeleteProduct = (product) => {
    setProductToDelete(product);
    setIsDeleteProductModalOpen(true);
  };

  const handleConfirmDeleteProduct = async () => {
    if (!productToDelete) return;
    setDeleteLoading(true);
    try {
      await productService.deleteProduct(productToDelete.productId || productToDelete.id);
      setIsDeleteProductModalOpen(false);
      setProductToDelete(null);
      await fetchProducts();
    } catch (error) {
      console.error('Failed to delete product:', error);
      setErrorMsg(error.message || 'Unable to delete product.');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleOpenViewProduct = (product) => {
    setProductToView(product);
    setIsProductViewOpen(true);
  };

  const filteredProducts = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();
    return products.filter((product) => {
      if (!query) return true;
      if (searchMode === 'ID') {
        return (product.productId || '').toLowerCase().includes(query);
      }
      if (searchMode === 'NAME') {
        return (product.productName || '').toLowerCase().includes(query);
      }
      if (searchMode === 'SKU') {
        return (product.skuCode || '').toLowerCase().includes(query);
      }
      return (
        (product.productId || '').toLowerCase().includes(query) ||
        (product.productName || '').toLowerCase().includes(query) ||
        (product.skuCode || '').toLowerCase().includes(query)
      );
    });
  }, [products, searchTerm, searchMode]);

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <main className="flex-1 p-6 sm:p-8 max-w-[1400px] w-full mx-auto">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-2">
          <span>Admin</span>
          <span>&gt;</span>
          <span className="text-slate-700">Products</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Product Catalog</h1>
            <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">
              View and manage your product list from the attached backend service.
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenAddProduct}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-4 py-2 text-xs font-bold text-white shadow-md transition hover:bg-[#0F766E]"
          >
            <PlusSquare className="w-4 h-4" />
            Add Product
          </button>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-2xl flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
              <div>
                <span className="font-bold block">Backend Connection Error</span>
                <span className="text-slate-600">{errorMsg}</span>
              </div>
            </div>
            <button
              onClick={fetchProducts}
              className="px-3 py-1.5 bg-white border border-rose-200 text-rose-700 font-bold rounded-xl hover:bg-rose-100 transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5 shrink-0" />
              <span>Retry</span>
            </button>
          </div>
        )}

        <ProductFilterBar
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          searchMode={searchMode}
          setSearchMode={setSearchMode}
          showingCount={filteredProducts.length}
          totalCount={products.length}
          viewMode={viewMode}
          setViewMode={setViewMode}
        />

        <ProductTable
          products={filteredProducts}
          loading={loading}
          viewMode={viewMode}
          onView={handleOpenViewProduct}
          onEdit={handleOpenEditProduct}
          onDelete={handleOpenDeleteProduct}
        />
      </main>

      <ProductModal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        onSubmit={handleSaveProduct}
        product={selectedProduct}
        loading={productActionLoading}
      />

      <ProductViewModal
        isOpen={isProductViewOpen}
        onClose={() => setIsProductViewOpen(false)}
        product={productToView}
      />

      <ProductDeleteConfirmModal
        isOpen={isDeleteProductModalOpen}
        onClose={() => setIsDeleteProductModalOpen(false)}
        onConfirm={handleConfirmDeleteProduct}
        product={productToDelete}
        loading={deleteLoading}
      />
    </div>
  );
}
