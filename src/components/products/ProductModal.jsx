import React, { useEffect, useState } from 'react';
import { X, Save, PlusSquare, AlertCircle } from 'lucide-react';

export default function ProductModal({ isOpen, onClose, onSubmit, product = null, loading = false }) {
  const isEdit = Boolean(product);

  const [formData, setFormData] = useState({
    id: '',
    productName: '',
    productId: '',
    skuCode: '',
    mrp: '',
    ptr: '',
    imageUrl: '',
  });
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (product) {
      setFormData({
        id: product.id || '',
        productName: product.productName || '',
        productId: product.productId || '',
        skuCode: product.skuCode || '',
        mrp: product.mrp || '',
        ptr: product.ptr || '',
        imageUrl: product.imageUrl || '',
      });
    } else {
      setFormData({
        id: '',
        productName: '',
        productId: '',
        skuCode: '',
        mrp: '',
        ptr: '',
        imageUrl: '',
      });
    }
    setErrorMsg('');
  }, [product, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMsg('');

    if (!formData.productName.trim()) {
      setErrorMsg('Product Name is required');
      return;
    }
    if (!formData.productId.trim()) {
      setErrorMsg('Product ID is required');
      return;
    }
    if (!formData.skuCode.trim()) {
      setErrorMsg('SKU Code is required');
      return;
    }
    if (!formData.mrp.trim()) {
      setErrorMsg('MRP is required');
      return;
    }
    if (!formData.ptr.trim()) {
      setErrorMsg('PTR is required');
      return;
    }

    try {
      await onSubmit(formData);
    } catch (error) {
      setErrorMsg(error.message || 'Unable to save product.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="w-full max-w-3xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 bg-slate-50 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0D9488]/10 text-[#0D9488]">
              {isEdit ? <Save className="h-5 w-5" /> : <PlusSquare className="h-5 w-5" />}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {isEdit ? 'Update Product' : 'Add Product'}
              </h3>
              <p className="text-xs text-slate-500">
                {isEdit ? 'Edit product details and save changes.' : 'Create a new product record in the catalog.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl p-2 text-slate-500 transition hover:bg-slate-200 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          {errorMsg && (
            <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700">
              <AlertCircle className="h-4 w-4" />
              <span className="text-xs font-semibold">{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              Product Name
              <input
                name="productName"
                value={formData.productName}
                onChange={handleChange}
                placeholder="Product name"
                className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
              />
            </label>

            <label className="space-y-2 text-xs font-semibold text-slate-700">
              Product ID
              <input
                name="productId"
                value={formData.productId}
                onChange={handleChange}
                placeholder="PRD-001"
                className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
              />
            </label>

            <label className="space-y-2 text-xs font-semibold text-slate-700">
              SKU Code
              <input
                name="skuCode"
                value={formData.skuCode}
                onChange={handleChange}
                placeholder="SKU12345"
                className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
              />
            </label>

            <label className="space-y-2 text-xs font-semibold text-slate-700">
              MRP
              <input
                name="mrp"
                value={formData.mrp}
                onChange={handleChange}
                placeholder="₹ 0.00"
                className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
              />
            </label>

            <label className="space-y-2 text-xs font-semibold text-slate-700">
              PTR
              <input
                name="ptr"
                value={formData.ptr}
                onChange={handleChange}
                placeholder="₹ 0.00"
                className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
              />
            </label>

            <label className="space-y-2 text-xs font-semibold text-slate-700 sm:col-span-2">
              Image URL
              <input
                name="imageUrl"
                value={formData.imageUrl}
                onChange={handleChange}
                placeholder="https://..."
                className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
              />
            </label>
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0D9488] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#0F766E] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
