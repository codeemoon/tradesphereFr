import React, { useEffect, useState } from 'react';
import { X, Save, PlusSquare, AlertCircle, Store, ChevronRight, ChevronLeft, Trash2, Plus, CheckCircle2 } from 'lucide-react';
import { fetchApi } from '../../services/api';

/* ──────────────────────── Constants ──────────────────────── */

const outletTypes = [
  'MODERN_TRADE', 'GENERAL_STORE', 'E_COMMERCE', 'SUPER_STORE', 'GROCERY',
  'KIRANA_STORE', 'SUPER_MARKET', 'DEPARTMENTAL_STORE', 'KEY_ACCOUNT',
  'CONVENIENCE_STORE', 'DISCOUNT_STORE', 'SPECIALITY_STORE', 'MALLS', 'MEDICAL_STORE',
  'E_COMMERCE_E_TAILERS',
];

const outletStatuses = ['ACTIVE', 'INACTIVE', 'BLOCK'];

const emptyRetailer = {
  retailerId: '',
  retailerName: '',
  phoneNumber: '',
  address: '',
  panNumber: '',
  retailerStatus: 'ACTIVE',
};

const emptyOutlet = {
  outletId: '',
  outletName: '',
  phoneNumber: '',
  alternateContactNumber: '',
  email: '',
  address: '',
  territoryId: '',
  beatId: '',
  promoterId: '',
  outletType: 'GENERAL_STORE',
  outletStatus: 'ACTIVE',
  gstNumber: '',
  City: '',
  State: '',
  panNumber: '',
  latitude: '',
  longitude: '',
  creditDays: '',
  creditLimits: '',
};

/* ──────────────────────── Component ──────────────────────── */

export default function RetailerModal({ isOpen, onClose, onSubmit, retailer = null, loading = false }) {
  const isEdit = Boolean(retailer);

  /* ── State ── */
  const [step, setStep] = useState(1);                     // 1 = Retailer info, 2 = Add Shops
  const [retailerData, setRetailerData] = useState(emptyRetailer);
  const [shops, setShops] = useState([]);                   // array of outlet objects
  const [currentShop, setCurrentShop] = useState(null);     // outlet being edited inline
  const [errorMsg, setErrorMsg] = useState('');
  const [savingShop, setSavingShop] = useState(false);

  /* ── Reset on open / close ── */
  useEffect(() => {
    if (retailer) {
      setRetailerData({
        ...emptyRetailer,
        retailerId: retailer.retailerId || '',
        retailerName: retailer.retailerName || retailer.shopName || '',
        phoneNumber: retailer.phoneNumber || '',
        address: retailer.address || '',
        panNumber: retailer.panNumber || '',
        retailerStatus: retailer.retailerStatus || 'ACTIVE',
      });
      // Pre-load existing outlet IDs as placeholder cards
      if (retailer.outletIds && retailer.outletIds.length > 0) {
        setShops(retailer.outletIds.map((id) => ({ outletId: id, outletName: id, _saved: true })));
      } else {
        setShops([]);
      }
    } else {
      setRetailerData(emptyRetailer);
      setShops([]);
    }
    setStep(1);
    setCurrentShop(null);
    setErrorMsg('');
  }, [retailer, isOpen]);

  if (!isOpen) return null;

  /* ── Handlers ── */
  const handleRetailerChange = (e) => {
    const { name, value } = e.target;
    setRetailerData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGoToStep2 = () => {
    setErrorMsg('');
    if (!retailerData.retailerId.trim()) { setErrorMsg('Retailer ID is required.'); return; }
    if (!retailerData.retailerName.trim()) { setErrorMsg('Retailer name is required.'); return; }
    if (!retailerData.phoneNumber.trim()) { setErrorMsg('Phone number is required.'); return; }
    setStep(2);
  };

  /* ── Open blank shop form ── */
  const handleAddShopClick = () => {
    setCurrentShop({ ...emptyOutlet });
    setErrorMsg('');
  };

  const handleShopChange = (e) => {
    const { name, value } = e.target;
    setCurrentShop((prev) => ({ ...prev, [name]: value }));
  };

  /* ── Save a single shop (POST /api/outlets/add) ── */
  const handleSaveShop = async () => {
    if (!currentShop) return;
    if (!currentShop.outletId.trim()) { setErrorMsg('Outlet ID is required.'); return; }
    if (!currentShop.outletName.trim()) { setErrorMsg('Shop / Outlet name is required.'); return; }
    setErrorMsg('');
    setSavingShop(true);

    try {
      const payload = {
        ...currentShop,
        latitude: currentShop.latitude === '' ? null : Number(currentShop.latitude),
        longitude: currentShop.longitude === '' ? null : Number(currentShop.longitude),
        creditDays: currentShop.creditDays === '' ? null : Number(currentShop.creditDays),
        creditLimits: currentShop.creditLimits === '' ? null : Number(currentShop.creditLimits),
      };

      // Call the backend outlet endpoint
      const created = await fetchApi('/outlets/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      // Add to our local list — mark as saved
      setShops((prev) => [
        ...prev,
        {
          outletId: created?.outletId || currentShop.outletId,
          outletName: created?.outletName || currentShop.outletName,
          City: created?.City || currentShop.City,
          outletType: created?.outletType || currentShop.outletType,
          _saved: true,
        },
      ]);
      setCurrentShop(null);
    } catch (err) {
      console.error('Failed to create outlet:', err);
      setErrorMsg(err.message || 'Failed to create shop/outlet on the backend.');
    } finally {
      setSavingShop(false);
    }
  };

  /* ── Remove a shop from the list ── */
  const handleRemoveShop = (idx) => {
    setShops((prev) => prev.filter((_, i) => i !== idx));
  };

  /* ── Final submit ── */
  const handleFinalSubmit = async () => {
    setErrorMsg('');
    const outletIds = shops.map((s) => s.outletId).filter(Boolean);

    try {
      await onSubmit({
        ...retailerData,
        outletIds,
        retailerStatus: retailerData.retailerStatus || 'ACTIVE',
      });
    } catch (err) {
      setErrorMsg(err.message || 'Unable to save retailer.');
    }
  };

  /* ── Styles ── */
  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20 placeholder:text-slate-400';
  const labelClass = 'space-y-1.5 text-xs font-semibold text-slate-700';

  /* ──────────────────────── STEP 1 ──────────────────────── */
  const renderStep1 = () => (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className={labelClass}>
          Retailer ID *
          <input name="retailerId" value={retailerData.retailerId} onChange={handleRetailerChange}
            placeholder="RT-001" className={inputClass} required disabled={isEdit} />
        </label>
        <label className={labelClass}>
          Retailer Name *
          <input name="retailerName" value={retailerData.retailerName} onChange={handleRetailerChange}
            placeholder="Enter retailer name" className={inputClass} required />
        </label>
        <label className={labelClass}>
          Phone Number *
          <input name="phoneNumber" type="tel" value={retailerData.phoneNumber} onChange={handleRetailerChange}
            placeholder="9876543210" className={inputClass} required />
        </label>
        <label className={labelClass}>
          PAN Number
          <input name="panNumber" value={retailerData.panNumber} onChange={handleRetailerChange}
            placeholder="ABCDE1234F" className={inputClass} />
        </label>
        <label className={labelClass}>
          Status
          <select name="retailerStatus" value={retailerData.retailerStatus} onChange={handleRetailerChange} className={inputClass}>
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
            <option value="BLOCK">BLOCK</option>
          </select>
        </label>
        <label className={`${labelClass} sm:col-span-2`}>
          Address
          <textarea name="address" value={retailerData.address} onChange={handleRetailerChange}
            placeholder="Full address" rows="3" className={inputClass} />
        </label>
      </div>

      {/* Footer */}
      <div className="flex flex-col gap-3 pt-4 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose}
          className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">
          Cancel
        </button>
        <button type="button" onClick={handleGoToStep2}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0F766E]">
          Next: Add Shops
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </>
  );

  /* ──────────────────────── STEP 2 ──────────────────────── */
  const renderStep2 = () => (
    <>
      {/* Saved shops list */}
      {shops.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Added Shops ({shops.length})</h4>
          {shops.map((s, idx) => (
            <div key={s.outletId + idx}
              className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200/60 bg-emerald-50/50 px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                  <Store className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{s.outletName || s.outletId}</p>
                  <p className="text-[11px] text-slate-500">
                    {s.outletId}{s.City ? ` · ${s.City}` : ''}{s.outletType ? ` · ${s.outletType.replace(/_/g, ' ')}` : ''}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <button type="button" onClick={() => handleRemoveShop(idx)}
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Inline Shop Form */}
      {currentShop ? (
        <div className="rounded-2xl border border-[#0D9488]/30 bg-[#F0FDFA] p-4 space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <Store className="h-4 w-4 text-[#0D9488]" />
            <span className="text-sm font-bold text-slate-800">New Shop / Outlet Details</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className={labelClass}>
              Outlet ID *
              <input name="outletId" value={currentShop.outletId} onChange={handleShopChange}
                placeholder="OUT-001" className={inputClass} required />
            </label>
            <label className={labelClass}>
              Shop / Outlet Name *
              <input name="outletName" value={currentShop.outletName} onChange={handleShopChange}
                placeholder="Enter shop name" className={inputClass} required />
            </label>
            <label className={labelClass}>
              Phone Number
              <input name="phoneNumber" value={currentShop.phoneNumber} onChange={handleShopChange}
                placeholder="9876543210" className={inputClass} />
            </label>
            <label className={labelClass}>
              Email
              <input name="email" type="email" value={currentShop.email} onChange={handleShopChange}
                placeholder="shop@company.com" className={inputClass} />
            </label>
            <label className={labelClass}>
              Outlet Type
              <select name="outletType" value={currentShop.outletType} onChange={handleShopChange} className={inputClass}>
                {outletTypes.map((t) => (
                  <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>
                ))}
              </select>
            </label>
            <label className={labelClass}>
              Status
              <select name="outletStatus" value={currentShop.outletStatus} onChange={handleShopChange} className={inputClass}>
                {outletStatuses.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className={labelClass}>
              City
              <input name="City" value={currentShop.City} onChange={handleShopChange}
                placeholder="City" className={inputClass} />
            </label>
            <label className={labelClass}>
              State
              <input name="State" value={currentShop.State} onChange={handleShopChange}
                placeholder="State" className={inputClass} />
            </label>
            <label className={labelClass}>
              Territory ID
              <input name="territoryId" value={currentShop.territoryId} onChange={handleShopChange}
                placeholder="TR-001" className={inputClass} />
            </label>
            <label className={labelClass}>
              Beat ID
              <input name="beatId" value={currentShop.beatId} onChange={handleShopChange}
                placeholder="Beat" className={inputClass} />
            </label>
            <label className={labelClass}>
              Promoter ID
              <input name="promoterId" value={currentShop.promoterId} onChange={handleShopChange}
                placeholder="PRM-001" className={inputClass} />
            </label>
            <label className={labelClass}>
              GST Number
              <input name="gstNumber" value={currentShop.gstNumber} onChange={handleShopChange}
                placeholder="GSTIN" className={inputClass} />
            </label>
            <label className={labelClass}>
              PAN Number
              <input name="panNumber" value={currentShop.panNumber} onChange={handleShopChange}
                placeholder="PAN" className={inputClass} />
            </label>
            <label className={labelClass}>
              Alternate Contact
              <input name="alternateContactNumber" value={currentShop.alternateContactNumber} onChange={handleShopChange}
                placeholder="Alternate phone" className={inputClass} />
            </label>
            <label className={labelClass}>
              Latitude
              <input name="latitude" type="number" step="any" value={currentShop.latitude} onChange={handleShopChange}
                placeholder="21.1458" className={inputClass} />
            </label>
            <label className={labelClass}>
              Longitude
              <input name="longitude" type="number" step="any" value={currentShop.longitude} onChange={handleShopChange}
                placeholder="79.0882" className={inputClass} />
            </label>
            <label className={labelClass}>
              Credit Days
              <input name="creditDays" type="number" value={currentShop.creditDays} onChange={handleShopChange}
                placeholder="15" className={inputClass} />
            </label>
            <label className={labelClass}>
              Credit Limit
              <input name="creditLimits" type="number" value={currentShop.creditLimits} onChange={handleShopChange}
                placeholder="50000" className={inputClass} />
            </label>
            <label className={`${labelClass} sm:col-span-2`}>
              Address
              <textarea name="address" value={currentShop.address} onChange={handleShopChange}
                placeholder="Shop address" rows="2" className={inputClass} />
            </label>
          </div>

          <div className="flex gap-3 pt-1 justify-end">
            <button type="button" onClick={() => { setCurrentShop(null); setErrorMsg(''); }}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100">
              Cancel
            </button>
            <button type="button" onClick={handleSaveShop} disabled={savingShop}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D9488] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0F766E] disabled:opacity-60">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {savingShop ? 'Saving...' : 'Save Shop'}
            </button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={handleAddShopClick}
          className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 py-4 text-sm font-semibold text-slate-500 transition hover:border-[#0D9488] hover:bg-[#F0FDFA] hover:text-[#0D9488]">
          <Plus className="h-4 w-4" />
          Add Shop / Outlet
        </button>
      )}

      {/* Footer */}
      <div className="flex flex-col gap-3 pt-4 sm:flex-row sm:justify-between">
        <button type="button" onClick={() => { setStep(1); setCurrentShop(null); setErrorMsg(''); }}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">
          <ChevronLeft className="h-4 w-4" />
          Back to Retailer Details
        </button>
        <button type="button" onClick={handleFinalSubmit} disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0F766E] disabled:cursor-not-allowed disabled:opacity-70">
          {loading ? 'Saving...' : isEdit ? 'Update Retailer' : 'Create Retailer'}
          {shops.length > 0 && (
            <span className="ml-1 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold">
              {shops.length} shop{shops.length !== 1 ? 's' : ''}
            </span>
          )}
        </button>
      </div>
    </>
  );

  /* ──────────────────────── Render ──────────────────────── */
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-2xl">

        {/* ── Header ── */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0D9488]/10 text-[#0D9488]">
              {isEdit ? <Save className="h-5 w-5" /> : <PlusSquare className="h-5 w-5" />}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {isEdit ? 'Update Retailer' : 'Add Retailer'}
              </h3>
              <p className="text-xs text-slate-500">
                {step === 1 ? 'Step 1 — Retailer Information' : 'Step 2 — Add Shops / Outlets'}
              </p>
            </div>
          </div>

          {/* Step indicator */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5">
              <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-all ${
                step === 1 ? 'bg-[#0D9488] text-white shadow-md' : 'bg-emerald-100 text-emerald-700'
              }`}>1</div>
              <div className="h-0.5 w-6 rounded-full bg-slate-200">
                <div className={`h-full rounded-full bg-[#0D9488] transition-all ${step >= 2 ? 'w-full' : 'w-0'}`} />
              </div>
              <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-all ${
                step === 2 ? 'bg-[#0D9488] text-white shadow-md' : 'bg-slate-100 text-slate-400'
              }`}>2</div>
            </div>
            <button type="button" onClick={onClose}
              className="rounded-2xl p-2 text-slate-500 transition hover:bg-slate-200 hover:text-slate-700">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* ── Body ── */}
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5 scrollbar-thin">
          {errorMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span className="text-xs font-semibold">{errorMsg}</span>
            </div>
          )}

          {step === 1 ? renderStep1() : renderStep2()}
        </div>
      </div>
    </div>
  );
}