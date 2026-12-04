import React from 'react';
import { Edit2, Trash2, Eye, Calendar, MapPin } from 'lucide-react';

export default function EmployeeTable({
  employees = [],
  onEdit,
  onDelete,
  onView,
  loading = false,
}) {
  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-2xs">
        <div className="w-8 h-8 border-4 border-[#0D9488] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-sm font-semibold text-slate-500">Loading Employee Directory...</p>
      </div>
    );
  }

  if (employees.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-2xs">
        <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3">
          <Calendar className="w-6 h-6 shrink-0" />
        </div>
        <h3 className="text-base font-bold text-slate-800 mb-1">No Employees Found</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          No employee records matched your current filters or search criteria.
        </p>
      </div>
    );
  }

  const getInitials = (name) => {
    if (!name) return 'E';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const getStatusBadge = (status = 'ACTIVE') => {
    const s = (status || 'ACTIVE').toUpperCase();
    if (s === 'ACTIVE') {
      return (
        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60 inline-flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          Active
        </span>
      );
    } else if (s === 'BLOCKED') {
      return (
        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200/60 inline-flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
          Blocked
        </span>
      );
    } else {
      return (
        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200 inline-flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
          Inactive
        </span>
      );
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-200/80 text-[11px] font-extrabold text-slate-500 tracking-wider uppercase">
              <th className="py-2.5 px-3 sm:py-3.5 sm:px-6">Name</th>
              <th className="py-2.5 px-3 sm:py-3.5 sm:px-6">Role</th>
              <th className="py-2.5 px-3 sm:py-3.5 sm:px-6 hidden md:table-cell">Territory / Dept</th>
              <th className="py-2.5 px-3 sm:py-3.5 sm:px-6">Status</th>
              <th className="py-2.5 px-3 sm:py-3.5 sm:px-6 hidden lg:table-cell">Join Date</th>
              <th className="py-2.5 px-3 sm:py-3.5 sm:px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs sm:text-sm font-medium">
            {employees.map((emp) => {
              const empCode = emp.employeeId || `E-${emp.id?.slice(-5) || '1001'}`;

              return (
                <tr
                  key={emp.id || emp.employeeId}
                  className="hover:bg-slate-50/80 transition-colors group"
                >
                  {/* NAME & AVATAR */}
                  <td className="py-2.5 px-3 sm:py-4 sm:px-6">
                    <div className="flex items-center gap-3">
                      {emp.profileImageUrl ? (
                        <img
                          src={emp.profileImageUrl}
                          alt={emp.employeeName}
                          className="w-9 h-9 rounded-full object-cover shrink-0 shadow-xs border border-slate-200"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      ) : null}
                      {!emp.profileImageUrl && (
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#0D9488] to-slate-700 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs">
                          {getInitials(emp.employeeName)}
                        </div>
                      )}
                      <div>
                        <h4 className="font-bold text-slate-800 text-sm leading-tight group-hover:text-[#0D9488] transition-colors">
                          {emp.employeeName || 'Unnamed Employee'}
                        </h4>
                        <div className="text-[11px] font-semibold text-slate-400 mt-0.5 flex items-center gap-2">
                          <span>{empCode}</span>
                          {emp.userName && <span className="text-slate-300">• @{emp.userName}</span>}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* ROLE / DESIGNATION */}
                  <td className="py-2.5 px-3 sm:py-4 sm:px-6">
                    <div className="font-semibold text-slate-800">
                      {emp.designation || emp.role?.replace(/_/g, ' ') || 'Team Member'}
                    </div>
                    <div className="text-[11px] text-slate-400 uppercase font-semibold">
                      {emp.role?.replace(/_/g, ' ') || 'EMPLOYEE'}
                    </div>
                  </td>

                  {/* DEPARTMENT / TERRITORY */}
                  <td className="py-2.5 px-3 sm:py-4 sm:px-6 text-slate-600 hidden md:table-cell">
                    <div className="flex items-center gap-1.5 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{emp.territoryId || 'General HQ'}</span>
                    </div>
                  </td>

                  {/* STATUS */}
                  <td className="py-2.5 px-3 sm:py-4 sm:px-6">
                    {getStatusBadge(emp.employeeStatus)}
                  </td>

                  {/* JOIN DATE */}
                  <td className="py-2.5 px-3 sm:py-4 sm:px-6 text-slate-500 font-medium text-xs hidden lg:table-cell">
                    {emp.joiningDate || 'N/A'}
                  </td>

                  {/* ACTIONS */}
                  <td className="py-2.5 px-3 sm:py-4 sm:px-6 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => onView && onView(emp)}
                        className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4 shrink-0" />
                      </button>
                      <button
                        onClick={() => onEdit && onEdit(emp)}
                        className="p-1.5 text-slate-400 hover:text-[#0D9488] hover:bg-teal-50 rounded-lg transition-colors cursor-pointer"
                        title="Edit Employee"
                      >
                        <Edit2 className="w-4 h-4 shrink-0" />
                      </button>
                      <button
                        onClick={() => onDelete && onDelete(emp)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Delete Employee"
                      >
                        <Trash2 className="w-4 h-4 shrink-0" />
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
