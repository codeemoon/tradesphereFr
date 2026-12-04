import { Eye, Edit2, Trash2, RefreshCw, Phone, Mail, MapPin } from 'lucide-react';

const getInitials = (name) => {
  if (!name) return 'PR';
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

  if (normalized === 'PENDING') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/60 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> Pending
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">
      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" /> Inactive
    </span>
  );
};

export default function PromoterTable({ promoters = [], onView, onEdit, onDelete, loading = false }) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-2xs">
        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-[#0D9488] border-t-transparent" />
        <p className="text-sm font-semibold text-slate-500">Loading promoter directory...</p>
      </div>
    );
  }

  if (!promoters.length) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-2xs">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <RefreshCw className="h-6 w-6" />
        </div>
        <h3 className="mb-1 text-base font-bold text-slate-800">No Promoters Found</h3>
        <p className="mx-auto max-w-sm text-xs text-slate-500">No promoter records matched the current filters.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              <th className="px-3 py-2.5 sm:px-6 sm:py-3.5">Promoter</th>
              <th className="px-3 py-2.5 sm:px-6 sm:py-3.5">Contact</th>
              <th className="px-3 py-2.5 sm:px-6 sm:py-3.5 hidden md:table-cell">Territory</th>
              <th className="px-3 py-2.5 sm:px-6 sm:py-3.5">Status</th>
              <th className="px-3 py-2.5 sm:px-6 sm:py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs sm:text-sm font-medium">
            {promoters.map((promoter) => (
              <tr key={promoter.id || promoter.promoterId} className="transition-colors hover:bg-slate-50/80">
                <td className="px-3 py-2.5 sm:px-6 sm:py-4">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#0D9488] to-slate-700 text-[10px] sm:text-xs font-bold text-white shadow-xs shrink-0">
                      {getInitials(promoter.promoterName)}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-800 truncate">{promoter.promoterName || 'Unnamed Promoter'}</h4>
                      <div className="mt-0.5 text-[10px] sm:text-[11px] font-semibold text-slate-400">{promoter.promoterId || 'N/A'}</div>
                    </div>
                  </div>
                </td>

                <td className="px-3 py-2.5 sm:px-6 sm:py-4 text-slate-600">
                  <div className="flex items-center gap-1.5 font-medium">
                    <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{promoter.phoneNumber || 'N/A'}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 font-medium hidden sm:flex">
                    <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{promoter.email || 'N/A'}</span>
                  </div>
                </td>

                <td className="px-3 py-2.5 sm:px-6 sm:py-4 text-slate-600 hidden md:table-cell">
                  <div className="flex items-center gap-1.5 font-medium">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{promoter.territoryName || promoter.territoryId || 'N/A'}</span>
                  </div>
                </td>

                <td className="px-3 py-2.5 sm:px-6 sm:py-4">{getStatusBadge(promoter.status)}</td>

                <td className="px-3 py-2.5 sm:px-6 sm:py-4 text-right">
                  <div className="inline-flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onView && onView(promoter)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                      title="View Promoter"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit && onEdit(promoter)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-teal-50 hover:text-[#0D9488]"
                      title="Edit Promoter"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete && onDelete(promoter)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      title="Delete Promoter"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
