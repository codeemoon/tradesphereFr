import { RefreshCw, Eye, Edit2, Trash2 } from 'lucide-react';

export default function ProductTable({ products = [], loading = false, isAdmin = false, onView, onEdit, onDelete }) {
  if (loading) {
    return (
      <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 p-8 sm:p-12 text-center shadow-2xs">
        <div className="w-8 h-8 border-4 border-[#0D9488] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-sm font-semibold text-slate-500">Loading product catalog...</p>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 p-8 sm:p-12 text-center shadow-2xs">
        <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3">
          <RefreshCw className="w-6 h-6 shrink-0" />
        </div>
        <h3 className="text-base font-bold text-slate-800 mb-1">No Products Found</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          No product records are available in the backend yet.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full min-w-[640px] text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-200/80 text-[10px] sm:text-[11px] font-extrabold text-slate-500 tracking-wider uppercase">
              <th className="py-2.5 sm:py-3.5 px-3 sm:px-6">SKU Code</th>
              <th className="py-2.5 sm:py-3.5 px-3 sm:px-6">Name</th>
              <th className="py-2.5 sm:py-3.5 px-3 sm:px-6 hidden sm:table-cell">Category</th>
              <th className="py-2.5 sm:py-3.5 px-3 sm:px-6 hidden md:table-cell">Unit / Pack</th>
              <th className="py-2.5 sm:py-3.5 px-3 sm:px-6">MRP / Sell</th>
              <th className="py-2.5 sm:py-3.5 px-3 sm:px-6 hidden sm:table-cell">Status</th>
              <th className="py-2.5 sm:py-3.5 px-3 sm:px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs sm:text-sm font-medium">
            {products.map((product) => (
              <tr key={product.id || product.skuCode} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-3 sm:py-4 px-3 sm:px-6 font-mono font-semibold text-slate-900 text-xs">{product.skuCode || 'N/A'}</td>
                <td className="py-3 sm:py-4 px-3 sm:px-6 text-slate-700 max-w-[160px]">
                  <span className="block truncate">{product.name || 'Unnamed product'}</span>
                  {product.brand && <span className="block truncate text-[11px] text-slate-400">{product.brand}</span>}
                </td>
                <td className="py-3 sm:py-4 px-3 sm:px-6 text-slate-700 hidden sm:table-cell">{product.category || 'N/A'}</td>
                <td className="py-3 sm:py-4 px-3 sm:px-6 text-slate-700 hidden md:table-cell">
                  {[product.unit, product.packSize, product.packaging].filter(Boolean).join(' / ') || 'N/A'}
                </td>
                <td className="py-3 sm:py-4 px-3 sm:px-6 text-slate-700">
                  {product.mrp != null ? `₹${product.mrp}` : 'N/A'}
                  <span className="block text-[11px] text-slate-400">
                    {product.sellingPrice != null ? `₹${product.sellingPrice}` : 'N/A'}
                    {product.gstPercent != null ? ` · GST ${product.gstPercent}%` : ''}
                  </span>
                </td>
                <td className="py-3 sm:py-4 px-3 sm:px-6 text-slate-500 hidden sm:table-cell">{product.status || 'N/A'}</td>
                <td className="py-3 sm:py-4 px-3 sm:px-6 text-right">
                  <div className="inline-flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onView && onView(product)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                      title="View Product"
                    >
                      <Eye className="w-4 h-4 shrink-0" />
                    </button>
                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={() => onEdit && onEdit(product)}
                          className="p-1.5 text-slate-400 hover:text-[#0D9488] hover:bg-teal-50 rounded-lg transition-colors cursor-pointer"
                          title="Edit Product"
                        >
                          <Edit2 className="w-4 h-4 shrink-0" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete && onDelete(product)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete Product"
                        >
                          <Trash2 className="w-4 h-4 shrink-0" />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
