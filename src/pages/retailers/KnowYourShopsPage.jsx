import { useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { retailerService } from '../../services/retailerService';
import { outletService } from '../../services/outletService';
import {
  Search, Store, MapPin, Phone, Mail, Tag,
  ChevronRight, Loader2, ShoppingBag, Building2, AlertCircle
} from 'lucide-react';

/* ─────────────────────── Know Your Shops Page ─────────────────────── */

export default function KnowYourShopsPage() {
  const [retailerId, setRetailerId] = useState('');
  const [retailer, setRetailer] = useState(null);
  const [outlets, setOutlets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  /* ── Fetch retailer and its linked shops ── */
  const handleSearch = useCallback(async () => {
    const q = retailerId.trim();
    if (!q) {
      toast.error('Please enter a Retailer ID.');
      return;
    }

    setLoading(true);
    setSearched(true);
    setRetailer(null);
    setOutlets([]);

    try {
      // 1. Get retailer by ID
      const rt = await retailerService.getRetailerByRetailerId(q);
      if (!rt) {
        toast.error('No retailer found with this ID.');
        setLoading(false);
        return;
      }
      setRetailer(rt);

      // 2. Fetch each outlet by its outletId
      const ids = rt.outletIds || [];
      if (ids.length === 0) {
        toast('This retailer has no shops/outlets linked yet.', { icon: 'ℹ️' });
        setLoading(false);
        return;
      }

      const outletResults = await Promise.all(
        ids.map((oid) => outletService.getOutletByOutletId(oid))
      );
      setOutlets(outletResults.filter(Boolean));
    } catch (err) {
      console.error('Failed to fetch retailer shops:', err);
      toast.error(err.message || 'Failed to fetch retailer data.');
    } finally {
      setLoading(false);
    }
  }, [retailerId]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  /* ── Styles ── */
  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20 placeholder:text-slate-400';

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 lg:p-8 scrollbar-thin max-w-[1400px] w-full mx-auto">

      {/* ── Breadcrumb ── */}
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-1 sm:mb-2">
        <span>Retailers</span>
        <ChevronRight className="w-3 h-3" />
        <span className="text-slate-700">Know Your Shops</span>
      </div>

      {/* ── Title ── */}
      <div className="mb-5 sm:mb-8">
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight">
          Know Your Shops
        </h1>
        <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">
          Search by Retailer ID to view all shops / outlets linked to a retailer.
        </p>
      </div>

      {/* ── Search Bar ── */}
      <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-5 shadow-sm mb-5 sm:mb-8">
        <label className="block text-xs font-bold text-slate-700 mb-2">
          Enter Retailer ID
        </label>
        <div className="flex gap-3 items-stretch">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            <input
              value={retailerId}
              onChange={(e) => setRetailerId(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g. RT-001"
              className={`${inputClass} pl-10`}
              autoFocus
            />
          </div>
          <button
            onClick={handleSearch}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#0F766E] active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed shrink-0"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Search
          </button>
        </div>
      </div>

      {/* ── Results ── */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400">
          <Loader2 className="h-8 w-8 animate-spin text-[#0D9488]" />
          <p className="text-sm font-semibold">Fetching retailer and shops…</p>
        </div>
      )}

      {!loading && searched && !retailer && (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400">
          <AlertCircle className="h-8 w-8 text-rose-400" />
          <p className="text-sm font-semibold text-slate-500">No retailer found with ID "{retailerId}"</p>
        </div>
      )}

      {!loading && retailer && (
        <>
          {/* ── Retailer Info Card ── */}
          <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-5 shadow-sm mb-4 sm:mb-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0D9488]/10 text-[#0D9488]">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">{retailer.retailerName || '—'}</h3>
                <p className="text-xs text-slate-500">
                  {retailer.retailerId} · {retailer.retailerStatus || 'ACTIVE'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                <span>{retailer.phoneNumber || '—'}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                <span>{retailer.address || '—'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Tag className="h-3.5 w-3.5 text-slate-400" />
                <span>PAN: {retailer.panNumber || '—'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Store className="h-3.5 w-3.5 text-slate-400" />
                <span className="font-semibold text-[#0D9488]">{(retailer.outletIds || []).length} shop(s)</span>
              </div>
            </div>
          </div>

          {/* ── Shops Heading ── */}
          <div className="flex items-center gap-2 mb-4">
            <Building2 className="h-5 w-5 text-[#0D9488]" />
            <h2 className="text-lg font-bold text-slate-900">Linked Shops / Outlets</h2>
          </div>

          {outlets.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 py-12 text-center">
              <Store className="h-8 w-8 mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-semibold text-slate-500">No shops found for this retailer.</p>
              <p className="text-xs text-slate-400 mt-1">Outlet IDs may not be registered yet.</p>
            </div>
          )}

          {outlets.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-4">
              {outlets.map((outlet, idx) => (
                <div key={outlet.outletId || idx}
                  className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-5 shadow-sm hover:shadow-md transition-shadow">
                  {/* Shop header */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                        <Store className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">{outlet.outletName || '—'}</h4>
                        <p className="text-[11px] text-slate-500">{outlet.outletId}</p>
                      </div>
                    </div>
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                      outlet.outletStatus === 'ACTIVE'
                        ? 'bg-emerald-50 text-emerald-700'
                        : outlet.outletStatus === 'BLOCK'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-amber-50 text-amber-700'
                    }`}>
                      {outlet.outletStatus || 'ACTIVE'}
                    </span>
                  </div>

                  {/* Shop details grid */}
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-slate-600">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400">Type</span>
                      <p className="font-medium">{(outlet.outletType || '—').replace(/_/g, ' ')}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400">Phone</span>
                      <p className="font-medium">{outlet.phoneNumber || '—'}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400">Email</span>
                      <p className="font-medium truncate">{outlet.email || '—'}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400">GST</span>
                      <p className="font-medium">{outlet.gstNumber || '—'}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400">City</span>
                      <p className="font-medium">{outlet.City || '—'}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400">State</span>
                      <p className="font-medium">{outlet.State || '—'}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400">Territory</span>
                      <p className="font-medium">{outlet.territoryId || '—'}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400">Beat</span>
                      <p className="font-medium">{outlet.beatId || '—'}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400">Promoter</span>
                      <p className="font-medium">{outlet.promoterId || '—'}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400">Credit Days</span>
                      <p className="font-medium">{outlet.creditDays ?? '—'}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400">Credit Limit</span>
                      <p className="font-medium">{outlet.creditLimits != null ? `₹${outlet.creditLimits}` : '—'}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400">PAN</span>
                      <p className="font-medium">{outlet.panNumber || '—'}</p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[10px] font-bold uppercase text-slate-400">Address</span>
                      <p className="font-medium">{outlet.address || '—'}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ── Empty state before search ── */}
      {!loading && !searched && (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-400">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
            <Store className="h-8 w-8 text-slate-300" />
          </div>
          <p className="text-sm font-semibold text-slate-500">Enter a Retailer ID to view their shops</p>
          <p className="text-xs text-slate-400">Each retailer's linked outlets will appear as cards below.</p>
        </div>
      )}
    </main>
  );
}
