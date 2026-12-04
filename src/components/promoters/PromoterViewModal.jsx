import { X } from 'lucide-react';

export default function PromoterViewModal({ isOpen, onClose, promoter }) {
  if (!isOpen || !promoter) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl overflow-hidden rounded-t-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-2xl max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3 sm:px-6 sm:py-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Promoter Details</h3>
            <p className="text-xs text-slate-500">Full promoter profile information</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-2xl p-2 text-slate-500 transition hover:bg-slate-200 hover:text-slate-700">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:gap-4 px-4 py-4 sm:px-6 sm:py-5 text-sm text-slate-700 md:grid-cols-2 overflow-y-auto scrollbar-thin">
          <div><span className="font-semibold text-slate-900">Promoter ID:</span> {promoter.promoterId || 'N/A'}</div>
          <div><span className="font-semibold text-slate-900">Name:</span> {promoter.promoterName || 'N/A'}</div>
          <div><span className="font-semibold text-slate-900">Username:</span> {promoter.userName || promoter.username || 'N/A'}</div>
          <div><span className="font-semibold text-slate-900">Phone:</span> {promoter.phoneNumber || 'N/A'}</div>
          <div><span className="font-semibold text-slate-900">Email:</span> {promoter.email || 'N/A'}</div>
          <div><span className="font-semibold text-slate-900">Employee ID:</span> {promoter.employeeId || 'N/A'}</div>
          <div><span className="font-semibold text-slate-900">Territory ID:</span> {promoter.territoryId || 'N/A'}</div>
          <div><span className="font-semibold text-slate-900">Territory Name:</span> {promoter.territoryName || 'N/A'}</div>
          <div><span className="font-semibold text-slate-900">City:</span> {promoter.city || 'N/A'}</div>
          <div><span className="font-semibold text-slate-900">State:</span> {promoter.state || 'N/A'}</div>
          <div><span className="font-semibold text-slate-900">Status:</span> {promoter.status || 'N/A'}</div>
          <div className="md:col-span-2"><span className="font-semibold text-slate-900">Address:</span> {promoter.address || 'N/A'}</div>
        </div>

        <div className="flex items-center justify-end border-t border-slate-200 px-4 py-3 sm:px-6 sm:py-4 bg-slate-50 shrink-0">
          <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">Close</button>
        </div>
      </div>
    </div>
  );
}
