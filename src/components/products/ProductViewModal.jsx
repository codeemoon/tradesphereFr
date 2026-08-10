import React from 'react';
import { X, Image as ImageIcon, Tag, Barcode, DollarSign, ShoppingBag } from 'lucide-react';

export default function ProductViewModal({ isOpen, onClose, product }) {
  if (!isOpen || !product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 bg-slate-50 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0D9488]/10 text-[#0D9488]">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Product Details</h3>
              <p className="text-xs text-slate-500">View product metadata and catalog values.</p>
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

        <div className="p-6 overflow-y-auto space-y-4 text-xs text-slate-700">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <div className="flex items-center gap-2 text-slate-500 mb-2">
                <Tag className="h-4 w-4" />
                <span className="font-semibold uppercase tracking-wide">Product Name</span>
              </div>
              <div className="text-slate-900 font-semibold">{product.productName || 'N/A'}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <div className="flex items-center gap-2 text-slate-500 mb-2">
                <Barcode className="h-4 w-4" />
                <span className="font-semibold uppercase tracking-wide">Product ID</span>
              </div>
              <div className="text-slate-900 font-semibold">{product.productId || 'N/A'}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <div className="flex items-center gap-2 text-slate-500 mb-2">
                <ShoppingBag className="h-4 w-4" />
                <span className="font-semibold uppercase tracking-wide">SKU Code</span>
              </div>
              <div className="text-slate-900 font-semibold">{product.skuCode || 'N/A'}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <div className="flex items-center gap-2 text-slate-500 mb-2">
                <DollarSign className="h-4 w-4" />
                <span className="font-semibold uppercase tracking-wide">MRP</span>
              </div>
              <div className="text-slate-900 font-semibold">{product.mrp || 'N/A'}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <div className="flex items-center gap-2 text-slate-500 mb-2">
                <DollarSign className="h-4 w-4" />
                <span className="font-semibold uppercase tracking-wide">PTR</span>
              </div>
              <div className="text-slate-900 font-semibold">{product.ptr || 'N/A'}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <div className="flex items-center gap-2 text-slate-500 mb-2">
                <ImageIcon className="h-4 w-4" />
                <span className="font-semibold uppercase tracking-wide">Image URL</span>
              </div>
              <div className="text-slate-900 font-semibold break-all">{product.imageUrl || 'N/A'}</div>
            </div>
          </div>

          <div className="pt-2 text-right">
            <button
              onClick={onClose}
              className="rounded-2xl bg-slate-800 px-5 py-2 text-xs font-semibold text-white transition hover:bg-slate-900"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
