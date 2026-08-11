import React, { useEffect, useState } from 'react';
import { X, Save, PlusSquare, AlertCircle } from 'lucide-react';

const retailerTypes = [
  'HORECA',
  'GENERAL_STORE',
  'SUPER_MARKET',
  'DISTRIBUTOR_RETAILER',
  'E_COMMERCE',
  'CSD',
  'CPC',
];

const emptyForm = {
  retailerId: '',
  employeeId: '',
  shopName: '',
  ownerName: '',
  phoneNumber: '',
  alternateContactNumber: '',
  email: '',
  address: '',
  territoryId: '',
  beatId: '',
  promoterId: '',
  retailerType: 'GENERAL_STORE',
  gstNumber: '',
  city: '',
  state: '',
  panNumber: '',
  latitude: '',
  longitude: '',
  creditDays: '',
  creditLimits: '',
  retailerStatus: 'ACTIVE',
};

export default function RetailerModal({ isOpen, onClose, onSubmit, retailer = null, loading = false }) {
  const isEdit = Boolean(retailer);
  const [formData, setFormData] = useState(emptyForm);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (retailer) {
      setFormData({
        ...emptyForm,
        ...retailer,
        phoneNumber: retailer.phoneNumber || '',
        retailerStatus: retailer.retailerStatus || 'ACTIVE',
        retailerType: retailer.retailerType || 'GENERAL_STORE',
      });
    } else {
      setFormData(emptyForm);
    }
    setErrorMsg('');
  }, [retailer, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMsg('');

    if (!formData.shopName.trim()) {
      setErrorMsg('Shop name is required');
      return;
    }
    if (!formData.retailerId.trim()) {
      setErrorMsg('Retailer ID is required');
      return;
    }
    if (!formData.phoneNumber) {
      setErrorMsg('Phone number is required');
      return;
    }

    try {
      await onSubmit({
        ...formData,
        retailerType: formData.retailerType || null,
        retailerStatus: formData.retailerStatus || 'ACTIVE',
        latitude: formData.latitude === '' ? null : Number(formData.latitude),
        longitude: formData.longitude === '' ? null : Number(formData.longitude),
        creditDays: formData.creditDays === '' ? null : Number(formData.creditDays),
        creditLimits: formData.creditLimits === '' ? null : Number(formData.creditLimits),
      });
    } catch (error) {
      setErrorMsg(error.message || 'Unable to save retailer.');
    }
  };

  const inputClass =
    'w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-2 sm:p-4 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0D9488]/10 text-[#0D9488]">
              {isEdit ? <Save className="h-5 w-5" /> : <PlusSquare className="h-5 w-5" />}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">{isEdit ? 'Update Retailer' : 'Add Retailer'}</h3>
              <p className="text-xs text-slate-500">{isEdit ? 'Edit retailer details and save changes.' : 'Create a new retailer profile.'}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-2xl p-2 text-slate-500 transition hover:bg-slate-200 hover:text-slate-700">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          {errorMsg && (
            <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700">
              <AlertCircle className="h-4 w-4" />
              <span className="text-xs font-semibold">{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              Retailer ID
              <input name="retailerId" value={formData.retailerId} onChange={handleChange} placeholder="RT-001" className={inputClass} required />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              Shop Name
              <input name="shopName" value={formData.shopName} onChange={handleChange} placeholder="Enter shop name" className={inputClass} required />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              Owner Name
              <input name="ownerName" value={formData.ownerName} onChange={handleChange} placeholder="Enter owner name" className={inputClass} />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              Phone Number
              <input name="phoneNumber" type="number" value={formData.phoneNumber} onChange={handleChange} placeholder="9876543210" className={inputClass} required />
            </label>
<label className="space-y-2 text-xs font-semibold text-slate-700">
              Alternate Contact
              <input name="alternateContactNumber" value={formData.alternateContactNumber} onChange={handleChange} placeholder="Alternate phone" className={inputClass} />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              Email
              <input name="email" type="email" value={formData.email} onChange={handleChange} placeholder="retailer@company.com" className={inputClass} />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              Retailer Type
              <select name="retailerType" value={formData.retailerType} onChange={handleChange} className={inputClass}>
                {retailerTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              Status
              <select name="retailerStatus" value={formData.retailerStatus} onChange={handleChange} className={inputClass}>
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
                <option value="BLOCK">BLOCK</option>
              </select>
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              City
              <input name="city" value={formData.city} onChange={handleChange} placeholder="City" className={inputClass} />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              State
              <input name="state" value={formData.state} onChange={handleChange} placeholder="State" className={inputClass} />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              GST Number
              <input name="gstNumber" value={formData.gstNumber} onChange={handleChange} placeholder="GSTIN" className={inputClass} />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              PAN Number
              <input name="panNumber" value={formData.panNumber} onChange={handleChange} placeholder="PAN" className={inputClass} />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              Employee ID
              <input name="employeeId" value={formData.employeeId} onChange={handleChange} placeholder="EMP-001" className={inputClass} />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              Territory ID
              <input name="territoryId" value={formData.territoryId} onChange={handleChange} placeholder="TR-001" className={inputClass} />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              Beat ID
              <input name="beatId" value={formData.beatId} onChange={handleChange} placeholder="Beat" className={inputClass} />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              Promoter ID
              <input name="promoterId" value={formData.promoterId} onChange={handleChange} placeholder="PRM-001" className={inputClass} />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              Latitude
              <input name="latitude" type="number" step="any" value={formData.latitude} onChange={handleChange} placeholder="21.1458" className={inputClass} />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              Longitude
              <input name="longitude" type="number" step="any" value={formData.longitude} onChange={handleChange} placeholder="79.0882" className={inputClass} />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              Credit Days
              <input name="creditDays" type="number" step="any" value={formData.creditDays} onChange={handleChange} placeholder="15" className={inputClass} />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              Credit Limit
              <input name="creditLimits" type="number" step="any" value={formData.creditLimits} onChange={handleChange} placeholder="50000" className={inputClass} />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700 sm:col-span-2">
              Address
              <textarea name="address" value={formData.address} onChange={handleChange} placeholder="Address" rows="3" className={inputClass} />
            </label>
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">Cancel</button>
            <button type="submit" disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0D9488] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#0F766E] disabled:cursor-not-allowed disabled:opacity-70">
              {loading ? 'Saving...' : isEdit ? 'Update Retailer' : 'Create Retailer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
           