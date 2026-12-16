import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { IndianRupee, History, X, Search, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { productService } from '../../services/productService';

const formatDate = (date) => {
  if (!date) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(date));
};

export default function ProductPricingPage() {
  const { user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const isAdmin = currentUser?.role === 'ADMIN';
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [priceModal, setPriceModal] = useState(null);
  const [priceHistory, setPriceHistory] = useState([]);
  const [priceLoading, setPriceLoading] = useState(false);
  const [priceSaving, setPriceSaving] = useState(false);
  const [priceForm, setPriceForm] = useState({ mrp: '', sellingPrice: '', remarks: '' });

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const result = await productService.getAllProducts();
      setProducts(Array.isArray(result) ? result : []);
    } catch (err) {
      toast.error(err.message || 'Unable to load products.');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return products;
    return products.filter((p) =>
      [p.skuCode, p.name, p.brand, p.category].some((v) => v?.toLowerCase().includes(q))
    );
  }, [products, search]);

  const openPriceModal = async (product) => {
    setPriceModal(product);
    setPriceForm({ mrp: product.mrp ?? '', sellingPrice: product.sellingPrice ?? '', remarks: '' });
    setPriceHistory([]);
    setPriceLoading(true);
    try {
      const detail = await productService.getProductByProductId(product.id);
      setPriceHistory(Array.isArray(detail?.priceHistory) ? detail.priceHistory : []);
    } catch {
      setPriceHistory([]);
    } finally {
      setPriceLoading(false);
    }
  };

  const closePriceModal = () => {
    setPriceModal(null);
    setPriceForm({ mrp: '', sellingPrice: '', remarks: '' });
    setPriceHistory([]);
  };

  const handlePriceSubmit = async (e) => {
    e.preventDefault();
    if (!priceModal) return;
    const mrp = Number(priceForm.mrp);
    const sellingPrice = Number(priceForm.sellingPrice);
    if (!Number.isFinite(mrp) || mrp <= 0) { toast.error('MRP must be greater than zero.'); return; }
    if (!Number.isFinite(sellingPrice) || sellingPrice <= 0) { toast.error('Selling price must be greater than zero.'); return; }
    if (sellingPrice > mrp) { toast.error('Selling price cannot be higher than MRP.'); return; }

    setPriceSaving(true);
    try {
      const updated = await productService.updateProductPrice(priceModal.id, {
        mrp,
        sellingPrice,
        remarks: priceForm.remarks.trim() || null,
      });
      toast.success('Price updated successfully.');
      setPriceForm({ mrp: updated.mrp ?? mrp, sellingPrice: updated.sellingPrice ?? sellingPrice, remarks: '' });
      setPriceHistory(Array.isArray(updated?.priceHistory) ? updated.priceHistory : priceHistory);
      setPriceModal((prev) => prev ? { ...prev, mrp: updated.mrp ?? mrp, sellingPrice: updated.sellingPrice ?? sellingPrice } : prev);
      await fetchProducts();
    } catch (err) {
      toast.error(err.message || 'Unable to update price.');
    } finally {
      setPriceSaving(false);
    }
  };

  if (!isAdmin) {
    return (
      <main className="flex-1 p-3 sm:p-5 lg:p-8">
        <p className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
          Price management is available to administrators only.
        </p>
      </main>
    );
  }

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 lg:p-8 scrollbar-thin">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-1 sm:mb-2">
          <span>Products</span>
          <span>&gt;</span>
          <span className="text-slate-700">Price Management</span>
        </div>

        <div className="mb-4 sm:mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-slate-900">Price Management</h1>
            <p className="mt-1 text-xs text-slate-500">Update product prices and view price change history.</p>
          </div>
          <button type="button" onClick={fetchProducts} disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>

        <div className="mb-4 relative sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search product, SKU, brand..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20" />
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <div className="w-8 h-8 border-4 border-[#0D9488] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-sm font-semibold text-slate-500">Loading products...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <IndianRupee className="mx-auto mb-2 h-8 w-8 text-slate-300" />
            <p className="text-sm font-bold text-slate-700">No products found.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-slate-50 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">SKU Code</th>
                    <th className="px-4 py-3">Product Name</th>
                    <th className="px-4 py-3">MRP</th>
                    <th className="px-4 py-3">Selling Price</th>
                    <th className="px-4 py-3">GST</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((product) => (
                    <tr key={product.id || product.skuCode} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-900">{product.skuCode || 'N/A'}</td>
                      <td className="px-4 py-3 text-slate-700">
                        <span className="block font-semibold">{product.name || 'Unnamed'}</span>
                        {product.brand && <span className="block text-[11px] text-slate-400">{product.brand}</span>}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-800">{product.mrp != null ? `₹${product.mrp}` : '—'}</td>
                      <td className="px-4 py-3 font-semibold text-[#0D9488]">{product.sellingPrice != null ? `₹${product.sellingPrice}` : '—'}</td>
                      <td className="px-4 py-3 text-slate-500">{product.gstPercent != null ? `${product.gstPercent}%` : '—'}</td>
                      <td className="px-4 py-3 text-right">
                        <button type="button" onClick={() => openPriceModal(product)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700 transition hover:bg-amber-100">
                          <IndianRupee className="h-3.5 w-3.5" /> Update Price
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-3 text-xs text-slate-500">
              {filtered.length} product(s) {search.trim() ? 'matched' : 'total'}
            </div>
          </div>
        )}
      </div>

      {priceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-3 sm:p-6" onClick={closePriceModal}>
          <div className="relative max-h-[92vh] w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>

            {/* Gradient Header */}
            <div className="bg-gradient-to-r from-[#0D9488] to-[#0F766E] px-6 sm:px-8 py-5 sm:py-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-white">Price Management</h2>
                  <p className="text-sm text-white/70 mt-1">{priceModal.name} · <span className="font-mono text-white/50">{priceModal.skuCode}</span></p>
                </div>
                <button type="button" onClick={closePriceModal} className="rounded-xl p-2 text-white/50 hover:text-white hover:bg-white/10 transition-colors">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Current Price Cards inside header */}
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="rounded-xl bg-white/15 backdrop-blur-sm px-4 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-white/50 mb-0.5">Current MRP</p>
                  <p className="text-xl font-extrabold text-white">₹{priceModal.mrp ?? '—'}</p>
                </div>
                <div className="rounded-xl bg-white/15 backdrop-blur-sm px-4 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-white/50 mb-0.5">Selling Price</p>
                  <p className="text-xl font-extrabold text-white">₹{priceModal.sellingPrice ?? '—'}</p>
                </div>
                {priceModal.gstPercent != null && (
                  <div className="rounded-xl bg-white/15 backdrop-blur-sm px-4 py-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-white/50 mb-0.5">GST</p>
                    <p className="text-xl font-extrabold text-white">{priceModal.gstPercent}%</p>
                  </div>
                )}
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="overflow-y-auto max-h-[calc(92vh-200px)] scrollbar-thin">
              {/* Update Form */}
              <form onSubmit={handlePriceSubmit} className="px-6 sm:px-8 pt-6 pb-5">
                <h3 className="mb-4 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  <IndianRupee className="h-3.5 w-3.5" /> Set New Price
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">New MRP <span className="text-rose-400">*</span></label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400 font-semibold">₹</span>
                      <input type="number" required min="0.01" step="0.01" value={priceForm.mrp}
                        onChange={(e) => setPriceForm((f) => ({ ...f, mrp: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-8 pr-4 py-3 text-sm font-bold text-slate-900 outline-none transition-all focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20 focus:bg-white" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">New Selling Price <span className="text-rose-400">*</span></label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400 font-semibold">₹</span>
                      <input type="number" required min="0.01" step="0.01" value={priceForm.sellingPrice}
                        onChange={(e) => setPriceForm((f) => ({ ...f, sellingPrice: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-8 pr-4 py-3 text-sm font-bold text-slate-900 outline-none transition-all focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20 focus:bg-white" />
                    </div>
                  </div>
                </div>
                <div className="mt-4">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Remark <span className="text-slate-300">(optional)</span></label>
                  <input type="text" maxLength={500} value={priceForm.remarks}
                    onChange={(e) => setPriceForm((f) => ({ ...f, remarks: e.target.value }))}
                    placeholder="e.g. Revised rate list Dec 2026"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 outline-none transition-all focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20 focus:bg-white placeholder:text-slate-300" />
                </div>
                <div className="mt-5 flex items-center justify-end gap-3">
                  <button type="button" onClick={closePriceModal}
                    className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all">
                    Cancel
                  </button>
                  <button type="submit" disabled={priceSaving}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0F766E] px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-teal-500/20 hover:shadow-lg hover:shadow-teal-500/30 hover:brightness-110 disabled:opacity-50 disabled:shadow-none transition-all">
                    {priceSaving ? (
                      <><div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Updating...</>
                    ) : (
                      <><IndianRupee className="h-4 w-4" /> Update Price</>
                    )}
                  </button>
                </div>
              </form>

              {/* Divider */}
              <div className="border-t border-slate-100 mx-6 sm:mx-8" />

              {/* Price History */}
              <div className="px-6 sm:px-8 py-6">
                <div className="mb-4 flex items-center gap-2">
                  <History className="h-4 w-4 text-slate-400" />
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Price History</h3>
                  {priceHistory.length > 0 && (
                    <span className="ml-auto rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-500">{priceHistory.length} entries</span>
                  )}
                </div>
                {priceLoading ? (
                  <div className="rounded-xl bg-slate-50 p-8 text-center">
                    <div className="w-6 h-6 border-3 border-[#0D9488] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                    <p className="text-sm text-slate-500">Loading history...</p>
                  </div>
                ) : priceHistory.length === 0 ? (
                  <div className="rounded-xl bg-slate-50 p-8 text-center">
                    <History className="mx-auto mb-2 h-6 w-6 text-slate-300" />
                    <p className="text-sm font-medium text-slate-400">No price history available.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="px-4 py-3">Date</th>
                          <th className="px-4 py-3">MRP</th>
                          <th className="px-4 py-3">Selling Price</th>
                          <th className="px-4 py-3">Changed By</th>
                          <th className="px-4 py-3">Remark</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {[...priceHistory].reverse().map((entry, i) => (
                          <tr key={i} className={i === 0 ? 'bg-teal-50/40' : 'hover:bg-slate-50/60'}>
                            <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">{formatDate(entry.changedAt)}</td>
                            <td className="px-4 py-3 font-bold text-slate-800">₹{entry.mrp}</td>
                            <td className="px-4 py-3 font-bold text-[#0D9488]">₹{entry.sellingPrice}</td>
                            <td className="px-4 py-3 text-xs text-slate-500">{entry.changedBy || '—'}</td>
                            <td className="px-4 py-3 text-xs text-slate-500 max-w-[180px] truncate" title={entry.remarks || ''}>{entry.remarks || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
