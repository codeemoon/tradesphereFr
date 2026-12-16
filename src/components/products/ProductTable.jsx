import { useState } from 'react';
import { RefreshCw, Eye, Edit2, Trash2, IndianRupee, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { productService } from '../../services/productService';

export default function ProductTable({ products = [], loading = false, isAdmin = false, onView, onEdit, onDelete, onPriceUpdated }) {
  const [editingId, setEditingId] = useState(null);
  const [priceSaving, setPriceSaving] = useState(false);
  const [priceForm, setPriceForm] = useState({ mrp: '', sellingPrice: '', remarks: '' });

  const startEditing = (product) => {
    setEditingId(product.id);
    setPriceForm({ mrp: product.mrp ?? '', sellingPrice: product.sellingPrice ?? '', remarks: '' });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setPriceForm({ mrp: '', sellingPrice: '', remarks: '' });
  };

  const handlePriceSave = async (product) => {
    const mrp = Number(priceForm.mrp);
    const sellingPrice = Number(priceForm.sellingPrice);
    if (!Number.isFinite(mrp) || mrp <= 0) { toast.error('MRP must be greater than zero.'); return; }
    if (!Number.isFinite(sellingPrice) || sellingPrice <= 0) { toast.error('Selling price must be greater than zero.'); return; }
    if (sellingPrice > mrp) { toast.error('Selling price cannot be higher than MRP.'); return; }

    setPriceSaving(true);
    try {
      await productService.updateProductPrice(product.id, {
        mrp,
        sellingPrice,
        remarks: priceForm.remarks.trim() || null,
      });
      toast.success('Price updated');
      cancelEditing();
      if (onPriceUpdated) onPriceUpdated();
    } catch (err) {
      toast.error(err.message || 'Unable to update price.');
    } finally {
      setPriceSaving(false);
    }
  };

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
            {products.map((product) => {
              const isEditing = editingId === product.id;
              return (
                <tr key={product.id || product.skuCode} className={`transition-colors ${isEditing ? 'bg-amber-50/40' : 'hover:bg-slate-50/80'}`}>
                  <td className="py-3 sm:py-4 px-3 sm:px-6 font-mono font-semibold text-slate-900 text-xs">{product.skuCode || 'N/A'}</td>
                  <td className="py-3 sm:py-4 px-3 sm:px-6 text-slate-700 max-w-[160px]">
                    <span className="block truncate">{product.name || 'Unnamed product'}</span>
                    {product.brand && <span className="block truncate text-[11px] text-slate-400">{product.brand}</span>}
                  </td>
                  <td className="py-3 sm:py-4 px-3 sm:px-6 text-slate-700 hidden sm:table-cell">{product.category || 'N/A'}</td>
                  <td className="py-3 sm:py-4 px-3 sm:px-6 text-slate-700 hidden md:table-cell">
                    {[product.unit, product.packSize, product.packaging].filter(Boolean).join(' / ') || 'N/A'}
                  </td>

                  {/* MRP / Sell — inline edit when active */}
                  <td className="py-2 sm:py-3 px-3 sm:px-6">
                    {isEditing ? (
                      <div className="flex flex-col gap-1.5 min-w-[140px]">
                        <div className="relative">
                          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-slate-400">₹</span>
                          <input
                            type="number" min="0.01" step="0.01" autoFocus
                            value={priceForm.mrp}
                            onChange={(e) => setPriceForm((f) => ({ ...f, mrp: e.target.value }))}
                            placeholder="MRP"
                            className="w-full pl-5 pr-2 py-1.5 text-xs font-semibold text-slate-900 border border-amber-300 bg-white rounded-lg outline-none focus:ring-2 focus:ring-amber-400/30 focus:border-amber-400 transition-all"
                          />
                        </div>
                        <div className="relative">
                          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-slate-400">₹</span>
                          <input
                            type="number" min="0.01" step="0.01"
                            value={priceForm.sellingPrice}
                            onChange={(e) => setPriceForm((f) => ({ ...f, sellingPrice: e.target.value }))}
                            placeholder="Sell"
                            className="w-full pl-5 pr-2 py-1.5 text-xs font-semibold text-[#0D9488] border border-amber-300 bg-white rounded-lg outline-none focus:ring-2 focus:ring-amber-400/30 focus:border-amber-400 transition-all"
                          />
                        </div>
                        <input
                          type="text" maxLength={500}
                          value={priceForm.remarks}
                          onChange={(e) => setPriceForm((f) => ({ ...f, remarks: e.target.value }))}
                          placeholder="Remark (optional)"
                          className="w-full px-2 py-1.5 text-[11px] text-slate-600 border border-slate-200 bg-slate-50 rounded-lg outline-none focus:ring-2 focus:ring-amber-400/30 focus:border-amber-300 transition-all placeholder:text-slate-300"
                        />
                      </div>
                    ) : (
                      <>
                        <span className="text-slate-700">{product.mrp != null ? `₹${product.mrp}` : 'N/A'}</span>
                        <span className="block text-[11px] text-slate-400">
                          {product.sellingPrice != null ? `₹${product.sellingPrice}` : 'N/A'}
                          {product.gstPercent != null ? ` · GST ${product.gstPercent}%` : ''}
                        </span>
                      </>
                    )}
                  </td>

                  <td className="py-3 sm:py-4 px-3 sm:px-6 text-slate-500 hidden sm:table-cell">{product.status || 'N/A'}</td>

                  {/* Actions */}
                  <td className="py-3 sm:py-4 px-3 sm:px-6 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      {isEditing ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handlePriceSave(product)}
                            disabled={priceSaving}
                            className="p-1.5 text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                            title="Save Price"
                          >
                            {priceSaving
                              ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              : <Check className="w-4 h-4 shrink-0" />}
                          </button>
                          <button
                            type="button"
                            onClick={cancelEditing}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Cancel"
                          >
                            <X className="w-4 h-4 shrink-0" />
                          </button>
                        </>
                      ) : (
                        <>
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
                                onClick={() => startEditing(product)}
                                className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                                title="Update Price"
                              >
                                <IndianRupee className="w-4 h-4 shrink-0" />
                              </button>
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
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
