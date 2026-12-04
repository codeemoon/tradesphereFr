import React from 'react';
import { Users, UserCheck, MapPin, Briefcase } from 'lucide-react';

export default function EmployeeStats({ employees = [] }) {
  const totalCount = employees.length;
  const activeCount = employees.filter(
    (e) => !e.employeeStatus || e.employeeStatus === 'ACTIVE'
  ).length;

  const rolesCount = new Set(employees.map((e) => e.role || e.designation)).size;
  const territoryCount = new Set(employees.map((e) => e.territoryId).filter(Boolean)).size;

  const activeRate = totalCount > 0 ? Math.round((activeCount / totalCount) * 100) : 100;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 mb-4 sm:mb-6">
      {/* Stat 1: Total Headcount */}
      <div className="bg-white rounded-2xl p-3 sm:p-5 border border-slate-200/80 shadow-2xs">
        <div className="flex items-center justify-between mb-2 sm:mb-3">
          <span className="text-[10px] sm:text-xs font-semibold text-slate-500">Total Headcount</span>
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-teal-50 text-[#0D9488] flex items-center justify-center">
            <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          </div>
        </div>
        <div className="text-xl sm:text-2xl font-extrabold text-slate-800 tracking-tight">
          {totalCount.toLocaleString()}
        </div>
        <div className="mt-1 sm:mt-2 text-[10px] sm:text-[11px] font-semibold text-slate-400 hidden sm:block">
          Total registered workforce
        </div>
      </div>

      {/* Stat 2: Active Now */}
      <div className="bg-white rounded-2xl p-3 sm:p-5 border border-slate-200/80 shadow-2xs">
        <div className="flex items-center justify-between mb-2 sm:mb-3">
          <span className="text-[10px] sm:text-xs font-semibold text-slate-500">Active Now</span>
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <UserCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          </div>
        </div>
        <div className="text-xl sm:text-2xl font-extrabold text-slate-800 tracking-tight">
          {activeCount.toLocaleString()}
        </div>
        <div className="mt-1 sm:mt-2 text-[10px] sm:text-[11px] font-semibold text-emerald-600">
          {activeRate}% active
        </div>
      </div>

      {/* Stat 3: Assigned Territories */}
      <div className="bg-white rounded-2xl p-3 sm:p-5 border border-slate-200/80 shadow-2xs">
        <div className="flex items-center justify-between mb-2 sm:mb-3">
          <span className="text-[10px] sm:text-xs font-semibold text-slate-500">Territories</span>
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          </div>
        </div>
        <div className="text-xl sm:text-2xl font-extrabold text-slate-800 tracking-tight">
          {territoryCount || 1}
        </div>
        <div className="mt-1 sm:mt-2 text-[10px] sm:text-[11px] font-semibold text-slate-400 hidden sm:block">
          Active operational zones
        </div>
      </div>

      {/* Stat 4: Roles / Designations */}
      <div className="bg-white rounded-2xl p-3 sm:p-5 border border-slate-200/80 shadow-2xs">
        <div className="flex items-center justify-between mb-2 sm:mb-3">
          <span className="text-[10px] sm:text-xs font-semibold text-slate-500">Active Roles</span>
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
            <Briefcase className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          </div>
        </div>
        <div className="text-xl sm:text-2xl font-extrabold text-slate-800 tracking-tight">
          {rolesCount || 1}
        </div>
        <div className="mt-1 sm:mt-2 text-[10px] sm:text-[11px] font-semibold text-teal-700 hidden sm:block">
          Distinct role designations
        </div>
      </div>
    </div>
  );
}
