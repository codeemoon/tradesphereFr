import React from 'react';
import { X, Mail, Phone, Calendar, MapPin, User, Shield, Briefcase, UserCheck, Clock, FileText, Image as ImageIcon } from 'lucide-react';

export default function EmployeeViewModal({ isOpen, onClose, employee }) {
  if (!isOpen || !employee) return null;

  const formatDate = (dateVal) => {
    if (!dateVal) return 'N/A';
    try {
      if (typeof dateVal === 'string') return dateVal;
      return new Date(dateVal).toLocaleString();
    } catch {
      return String(dateVal);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl max-h-[92vh] sm:max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-4 py-4 sm:px-6 sm:py-5 bg-gradient-to-r from-slate-900 to-[#1E293B] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            {employee.profileImageUrl ? (
              <img
                src={employee.profileImageUrl}
                alt={employee.employeeName}
                className="w-12 h-12 rounded-full object-cover border-2 border-white/30 shadow-md"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            ) : null}
            {!employee.profileImageUrl && (
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#0D9488] to-[#14B8A6] text-white font-bold text-base flex items-center justify-center border-2 border-white/20 shadow-md">
                {employee.employeeName ? employee.employeeName.charAt(0).toUpperCase() : 'E'}
              </div>
            )}
            <div>
              <h3 className="text-base font-bold tracking-tight">{employee.employeeName || 'N/A'}</h3>
              <p className="text-xs text-slate-300 font-mono">
                ID: {employee.employeeId || 'N/A'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5 shrink-0" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 text-xs scrollbar-thin">
          {/* Top Status & Role Header */}
          <div className="grid grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 text-center">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Database ID
              </span>
              <span className="font-mono text-slate-800 font-semibold text-[11px] truncate block">
                {employee.id || 'N/A'}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                User Role
              </span>
              <span className="bg-teal-100 text-teal-800 text-[10px] px-2.5 py-0.5 rounded-full font-bold inline-block">
                {employee.role || 'USER'}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Status
              </span>
              <span
                className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold inline-block ${
                  employee.employeeStatus === 'ACTIVE'
                    ? 'bg-emerald-100 text-emerald-800'
                    : employee.employeeStatus === 'BLOCKED'
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {employee.employeeStatus || 'ACTIVE'}
              </span>
            </div>
          </div>

          {/* Details Grid */}
          <div className="space-y-2 text-slate-700">
            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-medium flex items-center gap-2">
                <User className="w-3.5 h-3.5 text-slate-400" /> Username
              </span>
              <span className="font-semibold text-slate-800">{employee.userName || 'N/A'}</span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-medium flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-400" /> Email Address
              </span>
              <span className="font-semibold text-slate-800">{employee.email || 'N/A'}</span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-medium flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate-400" /> Phone Number
              </span>
              <span className="font-semibold text-slate-800">{employee.phoneNumber || 'N/A'}</span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-medium flex items-center gap-2">
                <Briefcase className="w-3.5 h-3.5 text-slate-400" /> Designation
              </span>
              <span className="font-semibold text-slate-800">{employee.designation || 'N/A'}</span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-medium flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-slate-400" /> Territory ID
              </span>
              <span className="font-semibold text-slate-800">{employee.territoryId || 'N/A'}</span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-medium flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> Joining Date
              </span>
              <span className="font-semibold text-slate-800">{employee.joiningDate || 'N/A'}</span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-medium flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> Date of Birth
              </span>
              <span className="font-semibold text-slate-800">{employee.dateOfBirth || 'N/A'}</span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-medium flex items-center gap-2">
                <Shield className="w-3.5 h-3.5 text-slate-400" /> Manager 1
              </span>
              <span className="font-semibold text-slate-800">{employee.managerName1 || 'N/A'}</span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-medium flex items-center gap-2">
                <Shield className="w-3.5 h-3.5 text-slate-400" /> Manager 2
              </span>
              <span className="font-semibold text-slate-800">{employee.managerName2 || 'N/A'}</span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-medium flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-slate-400" /> Created By
              </span>
              <span className="font-semibold text-slate-800">{employee.createdBy || 'N/A'}</span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-medium flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-slate-400" /> Updated By
              </span>
              <span className="font-semibold text-slate-800">{employee.updatedBy || 'N/A'}</span>
            </div>

            {employee.createdAt && (
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500 font-medium flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-slate-400" /> Created At
                </span>
                <span className="font-semibold text-slate-800">{formatDate(employee.createdAt)}</span>
              </div>
            )}

            {employee.updatedAt && (
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500 font-medium flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-slate-400" /> Updated At
                </span>
                <span className="font-semibold text-slate-800">{formatDate(employee.updatedAt)}</span>
              </div>
            )}
          </div>

          <div className="pt-2 text-right">
            <button
              onClick={onClose}
              className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-xl text-xs transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
