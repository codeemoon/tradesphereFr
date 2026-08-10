import React from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';

export default function ProductDeleteConfirmModal({ isOpen, onClose, onConfirm, product = null, loading = false }) {
  if (!isOpen || !product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 text-center">
        <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-6 h-6 shrink-0" />
        </div>

        <h3 className="text-lg font-bold text-slate-800 mb-1">Delete Product</h3>
        <p className="text-xs text-slate-500 mb-6">
          Are you sure you want to delete <span className="font-bold text-slate-800">{product.productName || product.productId}</span> (ID:{' '}
          <span className="font-mono text-slate-800">{product.productId || product.id}</span>)? This action cannot be undone.
        </p>

        <div className="flex items-center justify-center gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="w-1/2 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="w-1/2 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl text-xs shadow-md flex items-center justify-center gap-2 transition-colors disabled:opacity-70"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Deleting...
              </>
            ) : (
              'Delete Product'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
