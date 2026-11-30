import { useAuth } from '../../context/AuthContext';
import { useLocation } from 'react-router-dom';
import { Bell, Settings, ChevronLeft, ChevronRight } from 'lucide-react';
import { getTabNameFromPath } from '../../routeConfig';

export default function Header({ activePage, sidebarOpen, onToggleSidebar, onOpenProfile }) {
  const { user } = useAuth();
  const profile = user?.user || user;
  const location = useLocation();

  const displayedPage = activePage || getTabNameFromPath(location.pathname);
  const displayName = profile?.fullName || profile?.employeeName || profile?.userName || profile?.email?.split('@')[0] || 'TradeSphere User';
  const roleName = profile?.role || 'User';

  return (
    <header className="bg-white border-b border-slate-200 px-8 py-3.5 flex items-center justify-between shadow-2xs">
      <div className="flex items-center gap-2">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="p-2.5 rounded-2xl bg-white/80 border border-slate-200 text-slate-600 shadow-sm shadow-slate-200/50 hover:bg-white hover:text-slate-900 hover:shadow-md hover:shadow-slate-300/30 transition-all duration-200 ease-in-out"
            title={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
          >
            {sidebarOpen ? (
              <ChevronLeft className="w-5 h-5" />
            ) : (
              <ChevronRight className="w-5 h-5" />
            )}
          </button>
        )}
        <div className="text-sm font-semibold text-slate-700">{displayedPage}</div>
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
        <button type="button" onClick={onOpenProfile}
          aria-label={`Open ${displayName}'s profile`}
          className="flex items-center gap-3 rounded-xl pl-1 text-left outline-none transition hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#0D9488]">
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
        </button>
      </div>
    </header>
  );
}
