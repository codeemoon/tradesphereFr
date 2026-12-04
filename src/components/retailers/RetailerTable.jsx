import React from 'react';
import { Eye, Edit2, Trash2, RefreshCw, Phone, Mail, MapPin } from 'lucide-react';

const getInitials = (name) => {
  if (!name) return 'RT';
  const parts = name.trim().split(' ');
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
};

const getStatusBadge = (status = 'ACTIVE') => {
  const normalized = (status || 'ACTIVE').toUpperCase();
  if (normalized === 'ACTIVE') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/60 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Active
      </span>
    );
  }
  if (normalized === 'BLOCK') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200/60 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700">
        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" /> Block
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">
      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" /> Inactive
    </span>
  );
};

const getTypeBadge = (type) => {
  const friendly = type ? type.replace(/_/g, ' ') : 'N/A';
  return (
    <span className="inline-flex items-center rounded-full border border-indigo-200/60 bg-indigo-50 px-2.5 py-1 text-[11px] font-bold capitalize text-indigo-700">
      {friendly}
    </span>
  );
};

export default function RetailerTable({ retailers = [], onView, onEdit, onDelete, loading = false }) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-2xs">
        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-[#0D9488] border-t-transparent" />
        <p className="text-sm font-semibold text-slate-500">Loading retailer directory...</p>
      </div>
    );
  }

  if (!retailers.length) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-2xs">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <RefreshCw className="h-6 w-6" />
        </div>
        <h3 className="mb-1 text-base font-bold text-slate-800">No Retailers Found</h3>
        <p className="mx-auto max-w-sm text-xs text-slate-500">No retailer records matched the current filters.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              <th className="px-3 py-2.5 sm:px-6 sm:py-3.5">Retailer</th>
              <th className="px-3 py-2.5 sm:px-6 sm:py-3.5">Contact</th>
              <th className="px-3 py-2.5 sm:px-6 sm:py-3.5 hidden md:table-cell">Location</th>
              <th className="px-3 py-2.5 sm:px-6 sm:py-3.5 hidden lg:table-cell">Type</th>
              <th className="px-3 py-2.5 sm:px-6 sm:py-3.5">Status</th>
              <th className="px-3 py-2.5 sm:px-6 sm:py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs sm:text-sm font-medium">
            {retailers.map((retailer) => {
              const displayName = retailer.shopName || retailer.retailerName || 'Unnamed Retailer';
              const locationStr = [retailer.city, retailer.state].filter(Boolean).join(', ') || retailer.address || 'N/A';

              return (
                <tr key={retailer.id || retailer.retailerId} className="transition-colors hover:bg-slate-50/80">
                  <td className="px-3 py-2.5 sm:px-6 sm:py-4">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#0D9488] to-slate-700 text-[10px] sm:text-xs font-bold text-white shadow-xs shrink-0">
                        {getInitials(displayName)}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs sm:text-sm font-bold text-slate-800 truncate">{displayName}</h4>
                        <div className="mt-0.5 text-[10px] sm:text-[11px] font-semibold text-slate-400 truncate">
                          {retailer.retailerId || 'N/A'} {retailer.ownerName ? `\u00b7 ${retailer.ownerName}` : ''}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="px-3 py-2.5 sm:px-6 sm:py-4 text-slate-600">
                    <div className="flex items-center gap-1.5 font-medium">
                      <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{retailer.phoneNumber || 'N/A'}</span>
                    </div>
                    {retailer.email && (
                      <div className="mt-1 flex items-center gap-1.5 font-medium hidden sm:flex">
                        <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{retailer.email}</span>
                      </div>
                    )}
                  </td>

                  <td className="px-3 py-2.5 sm:px-6 sm:py-4 text-slate-600 hidden md:table-cell">
                    <div className="flex items-center gap-1.5 font-medium">
                      <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="truncate max-w-[200px]" title={locationStr}>{locationStr}</span>
                    </div>
                  </td>

                <td className="px-3 py-2.5 sm:px-6 sm:py-4 hidden lg:table-cell">{getTypeBadge(retailer.retailerType)}</td>

                <td className="px-3 py-2.5 sm:px-6 sm:py-4">{getStatusBadge(retailer.retailerStatus)}</td>

                <td className="px-3 py-2.5 sm:px-6 sm:py-4 text-right">
                  <div className="inline-flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onView && onView(retailer)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                      title="View Retailer"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit && onEdit(retailer)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-teal-50 hover:text-[#0D9488]"
                      title="Edit Retailer"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete && onDelete(retailer)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      title="Delete Retailer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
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