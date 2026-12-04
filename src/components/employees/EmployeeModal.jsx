import React, { useState, useEffect } from 'react';
import { X, UserPlus, Save, Loader2, AlertCircle } from 'lucide-react';

export default function EmployeeModal({
  isOpen,
  onClose,
  onSubmit,
  employee = null,
  loading = false,
}) {
  const isEdit = Boolean(employee);

  const [formData, setFormData] = useState({
    employeeId: '',
    employeeName: '',
    userName: '',
    email: '',
    phoneNumber: '',
    dateOfBirth: '',
    role: 'SALES_OFFICER',
    designation: '',
    territoryId: '',
    joiningDate: new Date().toISOString().split('T')[0],
    employeeStatus: 'ACTIVE',
    managerName1: '',
    managerName2: '',
  });

  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (employee) {
      setFormData({
        employeeId: employee.employeeId || '',
        employeeName: employee.employeeName || '',
        userName: employee.userName || '',
        email: employee.email || '',
        phoneNumber: employee.phoneNumber || '',
        dateOfBirth: employee.dateOfBirth || '',
        role: employee.role || 'SALES_OFFICER',
        designation: employee.designation || '',
        territoryId: employee.territoryId || '',
        joiningDate: employee.joiningDate || new Date().toISOString().split('T')[0],
        employeeStatus: employee.employeeStatus || 'ACTIVE',
        managerName1: employee.managerName1 || '',
        managerName2: employee.managerName2 || '',
      });
    } else {
      setFormData({
        employeeId: `E-${Math.floor(10000 + Math.random() * 90000)}`,
        employeeName: '',
        userName: '',
        email: '',
        phoneNumber: '',
        dateOfBirth: '',
        role: 'SALES_OFFICER',
        designation: 'Sales Representative',
        territoryId: 'TERR-01',
        joiningDate: new Date().toISOString().split('T')[0],
        employeeStatus: 'ACTIVE',
        managerName1: '',
        managerName2: '',
      });
    }
    setErrorMsg('');
  }, [employee, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.employeeId.trim()) {
      setErrorMsg('Employee ID is required');
      return;
    }
    if (!formData.employeeName.trim()) {
      setErrorMsg('Employee Name is required');
      return;
    }
    if (!formData.userName.trim()) {
      setErrorMsg('Username is required');
      return;
    }

    try {
      await onSubmit(formData);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save employee record.');
    }
  };

  const roleOptions = [
    'ADMIN',
    'NATIONAL_HEAD',
    'REGIONAL_MANAGER',
    'AREA_MANAGER',
    'SALES_OFFICER',
    'SALES_REPRESENTATIVE',
    'SUPERVISOR',
    'PROMOTER',
  ];

  const statusOptions = ['ACTIVE', 'INACTIVE', 'BLOCKED'];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[92vh] sm:max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-4 py-3 sm:px-6 sm:py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0D9488]/10 text-[#0D9488] flex items-center justify-center font-bold">
              {isEdit ? <Save className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">
                {isEdit ? 'Edit Employee Profile' : 'Add New Employee'}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                {isEdit
                  ? `Update employee info for ${formData.employeeId}`
                  : 'Register a new employee record in TradeSphere CRM'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5 shrink-0" />
          </button>
        </div>

        {/* Modal Body Form */}
        <form onSubmit={handleSubmitForm} className="p-4 sm:p-6 overflow-y-auto space-y-4 text-xs scrollbar-thin">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span className="font-semibold">{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Employee ID */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Employee ID <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="employeeId"
                required
                disabled={isEdit}
                value={formData.employeeId}
                onChange={handleChange}
                placeholder="e.g. E-84291"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0D9488] disabled:bg-slate-100 disabled:opacity-80"
              />
            </div>

            {/* Employee Name */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Employee Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="employeeName"
                required
                value={formData.employeeName}
                onChange={handleChange}
                placeholder="e.g. Elena Rodriguez"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>

            {/* Username */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                User Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="userName"
                required
                value={formData.userName}
                onChange={handleChange}
                placeholder="e.g. elena.rodriguez"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="elena@bngroup.com"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>

            {/* Phone Number */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
              <input
                type="text"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                placeholder="+91 98765 43210"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>

            {/* Date of Birth */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">Date of Birth</label>
              <input
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>

            {/* System Role */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">System Role</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0D9488] cursor-pointer"
              >
                {roleOptions.map((r) => (
                  <option key={r} value={r}>
                    {r.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>

            {/* Designation */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">Designation</label>
              <input
                type="text"
                name="designation"
                value={formData.designation}
                onChange={handleChange}
                placeholder="Senior Project Lead"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>

            {/* Territory ID */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">Territory / Department</label>
              <input
                type="text"
                name="territoryId"
                value={formData.territoryId}
                onChange={handleChange}
                placeholder="Product Strategy / TERR-01"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>

            {/* Joining Date */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">Joining Date</label>
              <input
                type="date"
                name="joiningDate"
                value={formData.joiningDate}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>

            {/* Account Status */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">Account Status</label>
              <select
                name="employeeStatus"
                value={formData.employeeStatus}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0D9488] cursor-pointer"
              >
                {statusOptions.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            {/* Primary Reporting Manager */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">Reporting Manager 1</label>
              <input
                type="text"
                name="managerName1"
                value={formData.managerName1}
                onChange={handleChange}
                placeholder="Manager Name"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>

            {/* Secondary Reporting Manager */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">Reporting Manager 2</label>
              <input
                type="text"
                name="managerName2"
                value={formData.managerName2}
                onChange={handleChange}
                placeholder="Secondary Manager Name"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>
          </div>

          {/* Modal Footer Buttons */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold rounded-xl text-xs shadow-md hover:shadow-lg flex items-center gap-2 transition-all cursor-pointer disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5 shrink-0" />
                  <span>{isEdit ? 'Update Employee' : 'Save Employee'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
