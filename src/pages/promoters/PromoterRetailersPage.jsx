import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Store, Search, UserCheck, Phone, MapPin, RefreshCw, Sparkles, Building2 } from 'lucide-react';
import { retailerService } from '../../services/retailerService';
import { promoterService } from '../../services/promoterService';
import { outletService } from '../../services/outletService';

const getStatusBadge = (status = 'ACTIVE') => {
  const normalized = (status || 'ACTIVE').toUpperCase();
  if (normalized === 'ACTIVE') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/60 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Active
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">
      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" /> {status}
    </span>
  );
};

export default function PromoterRetailersPage() {
  const [promotersList, setPromotersList] = useState([]);
  const [selectedPromoterId, setSelectedPromoterId] = useState('');
  const [inputPromoterId, setInputPromoterId] = useState('');
  const [retailers, setRetailers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingPromoters, setLoadingPromoters] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');

  const fetchRetailersForPromoter = async (promoterId) => {
    const pid = promoterId.trim();
    if (!pid) return;

    setLoading(true);
    try {
      let list = [];
      const lowerPid = pid.toLowerCase();

      // 1. Try dedicated GET /api/retailers/rt/{promoterId}
      try {
        const data = await retailerService.getRetailersByPromoterId(pid);
        if (Array.isArray(data) && data.length > 0) {
          list = data;
        }
      } catch (primaryErr) {
        console.warn('Dedicated GET /api/retailers/rt/{promoterId} call failed:', primaryErr);
      }

      // 2. Fetch outlets for this promoter ID to get connected outlet IDs
      let promoterOutletIds = new Set();
      try {
        const outlets = await outletService.getOutletsByPromoterId(pid);
        if (Array.isArray(outlets)) {
          outlets.forEach((o) => {
            if (o.outletId) promoterOutletIds.add(String(o.outletId).toLowerCase());
          });
        }
      } catch {
        // ignore if outlets endpoint fails
      }

      // 3. Scan all retailers and strictly filter connected ones
      if (list.length === 0) {
        try {
          const allRetailers = await retailerService.getAllRetailers();
          if (Array.isArray(allRetailers) && allRetailers.length > 0) {
            list = allRetailers.filter((r) => {
              // Direct promoterId match
              const matchPromoterId = r.promoterId && String(r.promoterId).toLowerCase() === lowerPid;
              // Direct promoterName match
              const matchPromoterName = r.promoterName && String(r.promoterName).toLowerCase().includes(lowerPid);
              // Created by match
              const matchCreatedBy = r.createdBy && String(r.createdBy).toLowerCase() === lowerPid;
              // Linked outlet match
              const matchOutlet = Array.isArray(r.outletIds) && r.outletIds.some((id) => promoterOutletIds.has(String(id).toLowerCase()));

              return matchPromoterId || matchPromoterName || matchCreatedBy || matchOutlet;
            });
          }
        } catch (fallbackErr) {
          console.error('Error fetching retailers:', fallbackErr);
        }
      }

      setRetailers(list);
      if (list.length > 0) {
        toast.success(`Loaded ${list.length} connected retailer(s) for Promoter ID "${pid}".`);
      } else {
        toast.error(`No connected retailers found for Promoter ID "${pid}".`);
      }
    } catch (err) {
      console.error('Failed to fetch retailers for promoter:', err);
      toast.error(err.message || `No retailers found for Promoter ID "${pid}".`);
      setRetailers([]);
    } finally {
      setLoading(false);
    }
  };

  // Initial load of promoters dropdown (leave selection empty for user to choose)
  useEffect(() => {
    const loadPromoters = async () => {
      setLoadingPromoters(true);
      try {
        const data = await promoterService.getAllPromoters();
        const list = Array.isArray(data) ? data : [];
        setPromotersList(list);
      } catch (err) {
        console.error('Failed to load promoters dropdown:', err);
        toast.error(err.message || 'Unable to load promoters dropdown.');
      } finally {
        setLoadingPromoters(false);
      }
    };
    loadPromoters();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!inputPromoterId.trim()) return;
    setSelectedPromoterId(inputPromoterId.trim());
    fetchRetailersForPromoter(inputPromoterId.trim());
  };

  const handleSelectPromoter = (e) => {
    const pid = e.target.value;
    setSelectedPromoterId(pid);
    setInputPromoterId(pid);
    if (pid) {
      fetchRetailersForPromoter(pid);
    } else {
      setRetailers([]);
    }
  };

  const filteredRetailers = retailers.filter((r) => {
    if (!searchFilter.trim()) return true;
    const q = searchFilter.toLowerCase().trim();
    const id = (r.retailerId || '').toLowerCase();
    const shop = (r.shopName || '').toLowerCase();
    const owner = (r.ownerName || '').toLowerCase();
    const city = (r.city || '').toLowerCase();
    const phone = String(r.phoneNumber || '').toLowerCase();
    return id.includes(q) || shop.includes(q) || owner.includes(q) || city.includes(q) || phone.includes(q);
  });

  const activePromoterObj = promotersList.find(
    (p) => (p.promoterId || p.id) === selectedPromoterId
  );

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 lg:p-8 scrollbar-thin max-w-[1400px] w-full mx-auto">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-1 sm:mb-2">
        <span>Admin</span>
        <span>&gt;</span>
        <span>Promoters</span>
        <span>&gt;</span>
        <span className="text-slate-700">Get your Retailers</span>
      </div>

      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight">
            Get your Retailers
          </h1>
          <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">
            Fetch and view all retailers associated with a specific promoter via Promoter ID (`GET /api/retailers/rt/{'{promoterId}'}`).
          </p>
        </div>
      </div>

      {/* Promoter Selector Card */}
      <div className="mb-4 sm:mb-6 rounded-2xl border border-slate-200/80 bg-white p-3 sm:p-5 shadow-2xs">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Select from existing Promoters dropdown */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Select Promoter from List:
            </label>
            <div className="relative">
              <select
                value={selectedPromoterId}
                onChange={handleSelectPromoter}
                disabled={loadingPromoters}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-8 text-xs font-semibold text-slate-800 outline-none transition focus:border-[#0D9488] focus:bg-white focus:ring-2 focus:ring-[#0D9488]/30"
              >
                <option value="">-- Select Promoter --</option>
                {promotersList.map((p) => {
                  const pid = p.promoterId || p.id;
                  return (
                    <option key={pid} value={pid}>
                      {p.promoterName ? `${p.promoterName} (${pid})` : pid}
                    </option>
                  );
                })}
              </select>
              <UserCheck className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          {/* Or enter Promoter ID manually */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Or Enter Promoter ID Manually:
            </label>
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={inputPromoterId}
                  onChange={(e) => setInputPromoterId(e.target.value)}
                  placeholder="e.g. PRM1001"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-800 placeholder-slate-400 outline-none transition focus:border-[#0D9488] focus:bg-white focus:ring-2 focus:ring-[#0D9488]/30"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D9488] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#0F766E] shrink-0"
              >
                <Search className="h-4 w-4" />
                <span>Fetch Retailers</span>
              </button>
            </form>
          </div>
        </div>

        {/* Selected Promoter Banner */}
        {selectedPromoterId && (
          <div className="mt-4 flex items-center justify-between rounded-xl border border-teal-100 bg-teal-50/60 px-4 py-2.5 text-xs">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#0D9488]" />
              <span className="font-semibold text-slate-700">
                Active Promoter ID: <span className="font-bold text-[#0D9488]">{selectedPromoterId}</span>
                {activePromoterObj?.promoterName && (
                  <span className="text-slate-500 font-normal"> ({activePromoterObj.promoterName})</span>
                )}
              </span>
            </div>
            <button
              type="button"
              onClick={() => fetchRetailersForPromoter(selectedPromoterId)}
              className="flex items-center gap-1 font-bold text-[#0D9488] hover:underline"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>
          </div>
        )}
      </div>

      {/* Retailers Filter Bar within this promoter's results */}
      {retailers.length > 0 && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Filter these retailers by shop, owner, city..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-1.5 text-xs font-medium text-slate-800 placeholder-slate-400 outline-none focus:border-[#0D9488] focus:bg-white"
            />
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          </div>
          <div className="text-xs font-semibold text-slate-500">
            Showing <span className="font-bold text-slate-900">{filteredRetailers.length}</span> of <span className="font-bold text-slate-900">{retailers.length}</span> retailers
          </div>
        </div>
      )}

      {/* Main Results Table */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-2xs">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-[#0D9488] border-t-transparent" />
          <p className="text-sm font-semibold text-slate-500">Fetching retailers for promoter `{selectedPromoterId}`...</p>
        </div>
      ) : !selectedPromoterId ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-2xs">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <Store className="h-6 w-6" />
          </div>
          <h3 className="mb-1 text-base font-bold text-slate-800">No Promoter Selected</h3>
          <p className="mx-auto max-w-sm text-xs text-slate-500">
            Select a promoter from the dropdown above or enter a Promoter ID to view associated retailers.
          </p>
        </div>
      ) : retailers.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-2xs">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <Building2 className="h-6 w-6" />
          </div>
          <h3 className="mb-1 text-base font-bold text-slate-800">No Retailers Found</h3>
          <p className="mx-auto max-w-sm text-xs text-slate-500">
            There are currently no retailer records assigned to Promoter ID <span className="font-bold">{selectedPromoterId}</span>.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-3.5">Retailer ID</th>
                  <th className="px-6 py-3.5">Shop Name</th>
                  <th className="px-6 py-3.5">Owner Name</th>
                  <th className="px-6 py-3.5">Contact</th>
                  <th className="px-6 py-3.5">City / State</th>
                  <th className="px-6 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredRetailers.map((r, idx) => (
                  <tr key={r.retailerId || idx} className="transition-colors hover:bg-slate-50/80">
                    <td className="px-6 py-4 font-bold text-slate-900">{r.retailerId || 'N/A'}</td>
                    <td className="px-6 py-4 font-semibold text-slate-800">{r.shopName || 'N/A'}</td>
                    <td className="px-6 py-4 text-slate-700">{r.ownerName || 'N/A'}</td>
                    <td className="px-6 py-4 text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        <span>{r.phoneNumber || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        <span>{[r.city, r.state].filter(Boolean).join(', ') || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(r.retailerStatus)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
}
