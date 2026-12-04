import { useEffect, useState } from 'react';
import { X, Store, Phone, MapPin, RefreshCw, AlertCircle, ShoppingBag } from 'lucide-react';
import { retailerService } from '../../services/retailerService';

const getStatusBadge = (status = 'ACTIVE') => {
  const normalized = (status || 'ACTIVE').toUpperCase();
  if (normalized === 'ACTIVE') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/60 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Active
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" /> {status}
    </span>
  );
};

export default function PromoterRetailersModal({ isOpen, onClose, promoter }) {
  const [retailers, setRetailers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchRetailers = async () => {
    if (!promoter || (!promoter.promoterId && !promoter.id)) return;
    setLoading(true);
    setErrorMsg('');

    const promoterId = promoter.promoterId || promoter.id;

    try {
      const data = await retailerService.getRetailersByPromoterId(promoterId);
      setRetailers(Array.isArray(data) ? data : data ? [data] : []);
    } catch (error) {
      console.error('Failed to fetch promoter retailers:', error);
      setErrorMsg(error.message || 'Unable to fetch retailers for this promoter.');
      setRetailers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && promoter) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchRetailers();
    } else {
      setRetailers([]);
      setErrorMsg('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, promoter]);

  if (!isOpen || !promoter) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4 backdrop-blur-sm">
      <div className="w-full max-w-3xl overflow-hidden rounded-t-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-2xl flex flex-col max-h-[92vh] sm:max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-100 text-[#0D9488]">
              <Store className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Retailers for {promoter.promoterName || 'Promoter'}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Promoter ID: <span className="font-bold text-slate-700">{promoter.promoterId || 'N/A'}</span>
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

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 scrollbar-thin">
          {errorMsg && (
            <div className="mb-4 flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
                <span>{errorMsg}</span>
              </div>
              <button
                type="button"
                onClick={fetchRetailers}
                className="flex items-center gap-1 rounded-xl bg-white px-3 py-1 font-bold text-rose-700 shadow-2xs hover:bg-rose-100"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Retry</span>
              </button>
            </div>
          )}

          {loading ? (
            <div className="py-12 text-center">
              <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-[#0D9488] border-t-transparent" />
              <p className="text-xs font-semibold text-slate-500">Fetching related retailers...</p>
            </div>
          ) : retailers.length === 0 ? (
            <div className="py-12 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">No Retailers Found</h4>
              <p className="text-xs text-slate-500 mt-1">There are no retailers associated with this promoter ID yet.</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
              <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                    <th className="px-3 py-2.5 sm:px-4 sm:py-3">Retailer / Shop</th>
                    <th className="px-3 py-2.5 sm:px-4 sm:py-3 hidden sm:table-cell">Owner</th>
                    <th className="px-3 py-2.5 sm:px-4 sm:py-3">Contact</th>
                    <th className="px-3 py-2.5 sm:px-4 sm:py-3 hidden md:table-cell">Location</th>
                    <th className="px-3 py-2.5 sm:px-4 sm:py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {retailers.map((r, idx) => (
                    <tr key={r.retailerId || idx} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-3 py-2.5 sm:px-4 sm:py-3">
                        <div className="font-bold text-slate-800">{r.shopName || r.retailerId || 'N/A'}</div>
                        <div className="text-[10px] text-slate-400 font-semibold">{r.retailerId}</div>
                      </td>
                      <td className="px-3 py-2.5 sm:px-4 sm:py-3 text-slate-700 hidden sm:table-cell">{r.ownerName || 'N/A'}</td>
                      <td className="px-3 py-2.5 sm:px-4 sm:py-3 text-slate-600">
                        <div className="flex items-center gap-1">
                          <Phone className="h-3 w-3 text-slate-400 shrink-0" />
                          <span className="truncate">{r.phoneNumber || 'N/A'}</span>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 sm:px-4 sm:py-3 text-slate-600 hidden md:table-cell">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                          <span className="truncate">{[r.city, r.state].filter(Boolean).join(', ') || 'N/A'}</span>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 sm:px-4 sm:py-3">{getStatusBadge(r.retailerStatus)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 sm:px-6 sm:py-4 bg-slate-50">
          <span className="text-xs text-slate-500 font-medium">
            Total Retailers: <span className="font-bold text-slate-900">{retailers.length}</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
