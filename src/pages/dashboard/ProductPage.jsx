import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { productService } from '../../services/productService';
import ProductTable from '../../components/products/ProductTable';
import ProductFilterBar from '../../components/products/ProductFilterBar';
import ProductModal from '../../components/products/ProductModal';
import ProductDeleteConfirmModal from '../../components/products/ProductDeleteConfirmModal';
import ProductViewModal from '../../components/products/ProductViewModal';
import { PlusSquare } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function ProductPage() {
  const { user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const isAdmin = currentUser?.role === 'ADMIN';
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchMode, setSearchMode] = useState('SKU');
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

    try {
      const data = await productService.getAllProducts();
      setProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch products:', error);
      toast.error(error.message || 'Unable to load products from backend.');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchProducts();
  }, []);

  const handleOpenAddProduct = () => {
    if (!isAdmin) return;
    setSelectedProduct(null);
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = async (product) => {
    if (!isAdmin) return;
    try {
      const fullProduct = await productService.getProductByProductId(product.id);
      setSelectedProduct(fullProduct);
      setIsProductModalOpen(true);
    } catch (error) {
      console.error('Failed to fetch product details:', error);
      toast.error(error.message || 'Unable to load product details.');
    }
  };

  const handleSaveProduct = async (productData) => {
    setProductActionLoading(true);
    try {
      if (selectedProduct) {
        await productService.updateProduct(selectedProduct.id, productData);
        toast.success('Product updated successfully!');
      } else {
        await productService.createProduct(productData);
        toast.success('Product created successfully!');
      }
      setIsProductModalOpen(false);
      setSelectedProduct(null);
      await fetchProducts();
    } catch (error) {
      console.error('Failed to save product:', error);
      toast.error(error.message || 'Failed to save product.');
    } finally {
      setProductActionLoading(false);
    }
  };

  const handleOpenDeleteProduct = (product) => {
    if (!isAdmin) return;
    setProductToDelete(product);
    setIsDeleteProductModalOpen(true);
  };

  const handleConfirmDeleteProduct = async () => {
    if (!isAdmin || !productToDelete) return;
    setDeleteLoading(true);
    try {
      await productService.deleteProduct(productToDelete.skuCode);
      toast.success('Product deleted successfully!');
      setIsDeleteProductModalOpen(false);
      setProductToDelete(null);
      await fetchProducts();
    } catch (error) {
      console.error('Failed to delete product:', error);
      toast.error(error.message || 'Unable to delete product.');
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
      if (searchMode === 'NAME') {
        return (product.name || '').toLowerCase().includes(query);
      }
      if (searchMode === 'CATEGORY') {
        return (product.category || '').toLowerCase().includes(query);
      }
      if (searchMode === 'SKU') {
        return (product.skuCode || '').toLowerCase().includes(query);
      }
      return (
        (product.name || '').toLowerCase().includes(query) ||
        (product.category || '').toLowerCase().includes(query) ||
        (product.skuCode || '').toLowerCase().includes(query)
      );
    });
  }, [products, searchTerm, searchMode]);

  return (
    <div className="flex-1 flex flex-col min-w-0 min-h-0">
      <main className="flex-1 min-h-0 overflow-y-auto p-6 sm:p-8 max-w-[1400px] w-full mx-auto">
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
          {isAdmin && (
            <button
              type="button"
              onClick={handleOpenAddProduct}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-4 py-2 text-xs font-bold text-white shadow-md transition hover:bg-[#0F766E]"
            >
              <PlusSquare className="h-4 w-4" />
              Add Product
            </button>
          )}
        </div>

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
          isAdmin={isAdmin}
          onView={handleOpenViewProduct}
          onEdit={handleOpenEditProduct}
          onDelete={handleOpenDeleteProduct}
        />
      </main>

      {isAdmin && isProductModalOpen && (
        <ProductModal
          onClose={() => setIsProductModalOpen(false)}
          onSubmit={handleSaveProduct}
          product={selectedProduct}
          loading={productActionLoading}
        />
      )}

      <ProductViewModal
        isOpen={isProductViewOpen}
        onClose={() => setIsProductViewOpen(false)}
        product={productToView}
      />

      <ProductDeleteConfirmModal
        isOpen={isAdmin && isDeleteProductModalOpen}
        onClose={() => setIsDeleteProductModalOpen(false)}
        onConfirm={handleConfirmDeleteProduct}
        product={productToDelete}
        loading={deleteLoading}
      />
    </div>
  );
}
