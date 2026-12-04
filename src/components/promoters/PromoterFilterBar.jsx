import React from 'react';
import { Search, IdCard, UserRound, Phone, Mail, Sparkles, X, SlidersHorizontal } from 'lucide-react';

export default function PromoterFilterBar({
  searchTerm = '',
  setSearchTerm,
  searchMode = 'ID',
  setSearchMode,
  statusFilter = '',
  setStatusFilter,
  showingCount = 0,
  totalCount = 0,
}) {
  const searchTabs = [
    { id: 'ID', label: 'Promoter ID', icon: IdCard },
    { id: 'NAME', label: 'Name', icon: UserRound },
    { id: 'PHONE', label: 'Phone', icon: Phone },
    { id: 'EMAIL', label: 'Email', icon: Mail },
  ];

  const getPlaceholder = () => {
    switch (searchMode) {
      case 'NAME':
        return 'Type promoter name...';
      case 'PHONE':
        return 'Type phone number...';
      case 'EMAIL':
        return 'Type email address...';
      case 'ID':
      default:
        return 'Type promoter ID...';
    }
  };

  return (
    <div className="mb-3 sm:mb-4 flex flex-col gap-2.5 sm:gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-3 sm:p-4 shadow-2xs">
      <div className="flex flex-col items-stretch justify-between gap-3 border-b border-slate-100 pb-3 lg:flex-row lg:items-center">
        <div className="flex shrink-0 items-center overflow-x-auto rounded-xl border border-slate-200/70 bg-slate-100/90 p-1">
          {searchTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = searchMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSearchMode && setSearchMode(tab.id)}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                  isActive
                    ? 'border border-teal-100 bg-white text-[#0D9488] shadow-xs ring-1 ring-teal-500/10'
                    : 'text-slate-500 hover:bg-slate-200/50 hover:text-slate-800'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 shrink-0 ${isActive ? 'text-[#0D9488]' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="relative flex-1">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm && setSearchTerm(e.target.value)}
            placeholder={getPlaceholder()}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-10 py-2 text-xs font-medium text-slate-800 placeholder-slate-400 outline-none transition focus:border-[#0D9488] focus:bg-white focus:ring-2 focus:ring-[#0D9488]/30"
          />
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm && setSearchTerm('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-200 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter && setStatusFilter(e.target.value)}
              className="appearance-none rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-8 text-xs font-semibold text-slate-700 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/30"
            >
              <option value="">Status: All</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="PENDING">Pending</option>
            </select>
            <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
          <Sparkles className="h-3.5 w-3.5 text-[#0D9488]" />
          <span className="text-xs font-medium text-slate-500">
            Showing <span className="font-bold text-slate-900">{showingCount}</span> of{' '}
            <span className="font-bold text-slate-900">{totalCount}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
