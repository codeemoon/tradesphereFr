import React from 'react';
import { Filter, SlidersHorizontal, LayoutGrid, List, Search, AtSign, Mail, IdCard, Sparkles, X } from 'lucide-react';

export default function EmployeeFilterBar({
  roleFilter,
  setRoleFilter,
  statusFilter,
  setStatusFilter,
  searchMode = 'ID',
  setSearchMode,
  searchTerm = '',
  setSearchTerm,
  onClearFilters,
  showingCount,
  totalCount,
  viewMode = 'table',
  setViewMode,
}) {
  const rolesList = [
    'ADMIN',
    'NATIONAL_HEAD',
    'REGIONAL_MANAGER',
    'AREA_MANAGER',
    'SALES_OFFICER',
    'SALES_REPRESENTATIVE',
    'SUPERVISOR',
    'PROMOTER',
  ];

  const searchTabs = [
    { id: 'ID', label: 'Employee ID', icon: IdCard },
    { id: 'USERNAME', label: 'Username', icon: AtSign },
    { id: 'EMAIL', label: 'Email', icon: Mail },
    { id: 'ALL', label: 'Smart Search', icon: Sparkles },
  ];

  const getPlaceholder = () => {
    switch (searchMode) {
      case 'USERNAME':
        return 'Type username e.g. @john_doe...';
      case 'EMAIL':
        return 'Type email address e.g. john@bngroup.com...';
      case 'ALL':
        return 'Search employee name, role, department or keyword...';
      case 'ID':
      default:
        return 'Type Employee ID e.g. E-84291...';
    }
  };

  return (
    <div className="flex flex-col gap-2.5 sm:gap-3.5 mb-3 sm:mb-4 bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
      {/* Top Row: Sleek Segmented Search Mode & Live Input */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        {/* Sleek Segmented Pill Tabs */}
        <div className="flex items-center bg-slate-100/90 p-1 rounded-xl border border-slate-200/70 overflow-x-auto no-scrollbar shrink-0">
          {searchTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = searchMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSearchMode && setSearchMode(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-[#0D9488] shadow-xs border border-teal-100 ring-1 ring-teal-500/10'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-[#0D9488]' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Live Search Input with Clear Button */}
        <div className="relative flex-1">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm && setSearchTerm(e.target.value)}
            placeholder={getPlaceholder()}
            className="w-full pl-9 pr-9 py-2 bg-slate-50 hover:bg-slate-100/60 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0D9488]/30 focus:border-[#0D9488] focus:bg-white transition-all"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none shrink-0" />

          {/* Quick Clear Input Icon */}
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm && setSearchTerm('')}
              className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-200 absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors cursor-pointer"
              title="Clear search text"
            >
              <X className="w-3.5 h-3.5 shrink-0" />
            </button>
          )}
        </div>
      </div>

      {/* Bottom Row: Left Filters & Right View Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Left Filters */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Role / Department Filter */}
          <div className="relative">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="pl-9 pr-8 py-1.5 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 appearance-none focus:outline-none focus:ring-2 focus:ring-[#0D9488]/30 cursor-pointer transition-colors"
            >
              <option value="">Role / Dept: All</option>
              {rolesList.map((r) => (
                <option key={r} value={r}>
                  {r.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
            <Filter className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none shrink-0" />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="pl-9 pr-8 py-1.5 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 appearance-none focus:outline-none focus:ring-2 focus:ring-[#0D9488]/30 cursor-pointer transition-colors"
            >
              <option value="">Status: All</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="BLOCKED">Blocked / On Leave</option>
            </select>
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none shrink-0" />
          </div>

          {/* Reset Filters */}
          {(roleFilter || statusFilter || searchTerm || searchMode !== 'ID') && (
            <button
              type="button"
              onClick={onClearFilters}
              className="text-xs font-bold text-[#0D9488] hover:text-[#0F766E] transition-colors cursor-pointer px-2 py-1"
            >
              Reset All
            </button>
          )}
        </div>

        {/* Right Stats & View Mode */}
        <div className="flex items-center justify-between sm:justify-end gap-4">
          <span className="text-xs font-medium text-slate-500">
            Showing <span className="font-bold text-slate-700">{showingCount}</span> of{' '}
            <span className="font-bold text-slate-700">{totalCount}</span> records
          </span>

          {/* Layout Toggle Buttons */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setViewMode && setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white text-slate-800 shadow-xs'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4 shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode && setViewMode('table')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-white text-[#0D9488] shadow-xs'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
              title="Table View"
            >
              <List className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

