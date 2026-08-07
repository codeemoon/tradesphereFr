import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Search, Bell, Settings, User } from 'lucide-react';

export default function Header({ searchVal = '', setSearchVal }) {
  const { user } = useAuth();

  // Extract display name or fallback
  const displayName = user?.employeeName || user?.userName || user?.email?.split('@')[0] || 'Alex Mercer';
  const roleName = user?.role || 'System Admin';

  return (
    <header className="bg-white border-b border-slate-200 px-8 py-3.5 flex items-center justify-between shadow-2xs">
      {/* Search Input Container */}
      <div className="relative w-full max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none shrink-0" />
        <input
          type="text"
          value={searchVal}
          onChange={(e) => setSearchVal && setSearchVal(e.target.value)}
          placeholder="Search employees by name or ID..."
          className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0D9488]/30 focus:border-[#0D9488] focus:bg-white transition-all"
        />
      </div>

      {/* Right User & Tools Section */}
      <div className="flex items-center gap-4">
        {/* Notification Bell */}
        <button
          type="button"
          onClick={() => alert('No new notifications')}
          className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors relative cursor-pointer"
          title="Notifications"
        >
          <Bell className="w-5 h-5 shrink-0" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#0D9488] rounded-full border-2 border-white"></span>
        </button>

        {/* Settings Icon */}
        <button
          type="button"
          onClick={() => alert('Settings')}
          className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          title="Settings"
        >
          <Settings className="w-5 h-5 shrink-0" />
        </button>

        <div className="h-6 w-px bg-slate-200 mx-1"></div>

        {/* User Profile Pill */}
        <div className="flex items-center gap-3 pl-1">
          <div className="text-right hidden sm:block">
            <h4 className="text-xs font-bold text-slate-800 capitalize leading-tight">
              {displayName}
            </h4>
            <span className="text-[10px] text-slate-400 font-semibold tracking-wide uppercase">
              {roleName}
            </span>
          </div>

          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#0D9488] to-[#14B8A6] text-white flex items-center justify-center font-bold text-xs shadow-sm ring-2 ring-teal-50">
            {displayName.charAt(0).toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  );
}
