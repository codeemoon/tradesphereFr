import { Search, Tag, Sparkles, Boxes, X } from 'lucide-react';

export default function ProductFilterBar({
  searchTerm = '',
  setSearchTerm,
  searchMode = 'ID',
  setSearchMode,
  showingCount = 0,
  totalCount = 0,
  viewMode = 'table',
  setViewMode,
}) {
  const searchTabs = [
    { id: 'NAME', label: 'Name', icon: Tag },
    { id: 'SKU', label: 'SKU Code', icon: Sparkles },
    { id: 'CATEGORY', label: 'Category', icon: Boxes },
  ];

  const getPlaceholder = () => {
    switch (searchMode) {
      case 'NAME':
        return 'Type product name...';
      case 'CATEGORY':
        return 'Type product category...';
      case 'SKU':
        return 'Type SKU code...';
      default:
        return 'Type SKU code...';
    }
  };

  return (
    <div className="flex flex-col gap-3 mb-3 sm:mb-4 bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-slate-200/80 shadow-2xs">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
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

        <div className="relative flex-1">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm && setSearchTerm(e.target.value)}
            placeholder={getPlaceholder()}
            className="w-full pl-10 pr-9 py-2 bg-slate-50 hover:bg-slate-100/60 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0D9488]/30 focus:border-[#0D9488] focus:bg-white transition-all"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none shrink-0" />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm && setSearchTerm('')}
              className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-200 absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5 shrink-0" />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="text-xs font-medium text-slate-500">
          Showing <span className="font-bold text-slate-900">{showingCount}</span> of <span className="font-bold text-slate-900">{totalCount}</span>
        </div>
        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => setViewMode && setViewMode('grid')}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              viewMode === 'grid' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <span className="text-[10px] font-bold">Grid</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode && setViewMode('table')}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              viewMode === 'table' ? 'bg-white text-[#0D9488] shadow-xs' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <span className="text-[10px] font-bold">Table</span>
          </button>
        </div>
      </div>
    </div>
  );
}
