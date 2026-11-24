import { X, ShoppingBag } from 'lucide-react';

const details = [
  ['SKU Code', (product) => product.skuCode],
  ['Name', (product) => product.name],
  ['Description', (product) => product.description],
  ['Brand', (product) => product.brand],
  ['Category', (product) => product.category],
  ['Unit', (product) => product.unit],
  ['Pack Size', (product) => product.packSize],
  ['HSN Code', (product) => product.hsnCode],
  ['MRP', (product) => product.mrp != null ? `₹${product.mrp}` : null],
  ['Selling Price', (product) => product.sellingPrice != null ? `₹${product.sellingPrice}` : null],
  ['Tax', (product) => product.taxPercent != null ? `${product.taxPercent}%` : null],
  ['Status', (product) => product.status],
  ['Status Reason', (product) => product.statusReason],
  ['Image URL', (product) => product.imageUrl],
];

export default function ProductViewModal({ isOpen, onClose, product }) {
  if (!isOpen || !product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <section className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <header className="flex items-center justify-between gap-4 border-b border-slate-200 bg-slate-50 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0D9488]/10 text-[#0D9488]">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Product Details</h3>
              <p className="text-xs text-slate-500">{product.name || product.skuCode || 'Product'}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close"
            className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-200 hover:text-slate-700">
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="grid max-h-[calc(90vh-76px)] gap-3 overflow-y-auto p-5 sm:grid-cols-2 sm:p-6">
          {details.map(([label, getValue]) => {
            const value = getValue(product);
            if (value === null || value === undefined || value === '') return null;
            return (
              <div key={label} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{label}</p>
                <p className="mt-1 break-words text-sm font-semibold text-slate-900">{value}</p>
              </div>
            );
          })}
          <div className="flex justify-end sm:col-span-2">
            <button type="button" onClick={onClose}
              className="rounded-xl bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-900">
              Close
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
