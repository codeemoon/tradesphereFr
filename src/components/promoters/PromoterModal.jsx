import React, { useEffect, useState } from 'react';
import { X, Save, PlusSquare, AlertCircle } from 'lucide-react';

const emptyForm = {
  promoterId: '',
  promoterName: '',
  address: '',
  employeeId: '',
  username: '',
  phoneNumber: '',
  email: '',
  territoryId: '',
  territoryName: '',
  city: '',
  state: '',
  status: 'ACTIVE',
};

export default function PromoterModal({ isOpen, onClose, onSubmit, promoter = null, loading = false }) {
  const isEdit = Boolean(promoter);
  const [formData, setFormData] = useState(emptyForm);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (promoter) {
      setFormData({
        ...emptyForm,
        ...promoter,
        username: promoter.username || promoter.userName || '',
        phoneNumber: promoter.phoneNumber || '',
        status: promoter.status || 'ACTIVE',
      });
    } else {
      setFormData(emptyForm);
    }
    setErrorMsg('');
  }, [promoter, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMsg('');

    if (!formData.promoterName.trim()) {
      setErrorMsg('Promoter name is required');
      return;
    }
    if (!formData.promoterId.trim()) {
      setErrorMsg('Promoter ID is required');
      return;
    }
    if (!formData.phoneNumber) {
      setErrorMsg('Phone number is required');
      return;
    }
    if (!formData.email.trim()) {
      setErrorMsg('Email is required');
      return;
    }

    try {
      await onSubmit({
        ...formData,
        userName: formData.username || formData.userName || '',
        phoneNumber: Number(formData.phoneNumber),
      });
    } catch (error) {
      setErrorMsg(error.message || 'Unable to save promoter.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0D9488]/10 text-[#0D9488]">
              {isEdit ? <Save className="h-5 w-5" /> : <PlusSquare className="h-5 w-5" />}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">{isEdit ? 'Update Promoter' : 'Add Promoter'}</h3>
              <p className="text-xs text-slate-500">{isEdit ? 'Edit promoter details and save changes.' : 'Create a new promoter profile.'}</p>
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
              Promoter ID
              <input name="promoterId" value={formData.promoterId} onChange={handleChange} placeholder="PRM-001" className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20" required />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              Promoter Name
              <input name="promoterName" value={formData.promoterName} onChange={handleChange} placeholder="Enter promoter name" className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20" required />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              Username
              <input name="username" value={formData.username} onChange={handleChange} placeholder="username" className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20" />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              Employee ID
              <input name="employeeId" value={formData.employeeId} onChange={handleChange} placeholder="EMP-001" className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20" />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              Phone Number
              <input name="phoneNumber" type="number" value={formData.phoneNumber} onChange={handleChange} placeholder="9876543210" className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20" required />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              Email
              <input name="email" type="email" value={formData.email} onChange={handleChange} placeholder="promoter@company.com" className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20" required />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              Territory ID
              <input name="territoryId" value={formData.territoryId} onChange={handleChange} placeholder="TR-001" className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20" />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              Territory Name
              <input name="territoryName" value={formData.territoryName} onChange={handleChange} placeholder="North Zone" className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20" />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              City
              <input name="city" value={formData.city} onChange={handleChange} placeholder="City" className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20" />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              State
              <input name="state" value={formData.state} onChange={handleChange} placeholder="State" className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20" />
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700">
              Status
              <select name="status" value={formData.status} onChange={handleChange} className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20">
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
                <option value="PENDING">PENDING</option>
              </select>
            </label>
            <label className="space-y-2 text-xs font-semibold text-slate-700 sm:col-span-2">
              Address
              <textarea name="address" value={formData.address} onChange={handleChange} placeholder="Address" rows="3" className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20" />
            </label>
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">Cancel</button>
            <button type="submit" disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0D9488] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#0F766E] disabled:cursor-not-allowed disabled:opacity-70">
              {loading ? 'Saving...' : isEdit ? 'Update Promoter' : 'Create Promoter'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
