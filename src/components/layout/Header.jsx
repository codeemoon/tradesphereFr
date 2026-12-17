import { useAuth } from '../../context/AuthContext';
import { useLocation } from 'react-router-dom';
import { Bell, Settings, ChevronLeft, ChevronRight, Menu } from 'lucide-react';
import { getTabNameFromPath } from '../../routeConfig';

export default function Header({ activePage, sidebarOpen, onToggleSidebar, onOpenProfile, isMobile }) {
  const { user } = useAuth();
  const profile = user?.user || user;
  const location = useLocation();

  const displayedPage = activePage || getTabNameFromPath(location.pathname);
  const displayName = profile?.fullName || profile?.employeeName || profile?.userName || profile?.email?.split('@')[0] || 'TradeSphere User';
  const roleName = profile?.role || 'User';

  return (
    <header className="bg-white border-b border-slate-200 px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between shadow-2xs shrink-0">
      <div className="flex items-center gap-2 min-w-0">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="p-2 sm:p-2.5 rounded-xl sm:rounded-2xl bg-white/80 border border-slate-200 text-slate-600 shadow-sm hover:bg-white hover:text-slate-900 transition-all duration-200 ease-in-out shrink-0"
            title={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
          >
            {isMobile ? (
              <Menu className="w-5 h-5" />
            ) : sidebarOpen ? (
              <ChevronLeft className="w-5 h-5" />
            ) : (
              <ChevronRight className="w-5 h-5" />
            )}
          </button>
        )}
        <div className="text-sm font-semibold text-slate-700 truncate">{displayedPage}</div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4 shrink-0">
        <button
          type="button"
          onClick={() => alert('No new notifications')}
          className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors relative cursor-pointer"
          title="Notifications"
        >
          <Bell className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
          <span className="absolute top-1 right-1 sm:top-1.5 sm:right-1.5 w-2 h-2 bg-[#0D9488] rounded-full border-2 border-white"></span>
        </button>

        <button
          type="button"
          onClick={() => alert('Settings')}
          className="hidden sm:flex p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          title="Settings"
        >
          <Settings className="w-5 h-5 shrink-0" />
        </button>

        <div className="hidden sm:block h-6 w-px bg-slate-200 mx-1"></div>

        <button type="button" onClick={onOpenProfile}
          aria-label={`Open ${displayName}'s profile`}
          className="flex items-center gap-2 sm:gap-3 rounded-xl pl-1 text-left outline-none transition hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#0D9488]">
          <div className="text-right hidden md:block">
            <h4 className="text-xs font-bold text-slate-800 capitalize leading-tight">
              {displayName}
            </h4>
            <span className="text-[10px] text-slate-400 font-semibold tracking-wide uppercase">
              {roleName}
            </span>
          </div>

          {profile?.profileImageUrl ? (
            <img src={profile.profileImageUrl} alt={displayName}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover shadow-sm ring-2 ring-teal-50" />
          ) : (
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-tr from-[#0D9488] to-[#14B8A6] text-white flex items-center justify-center font-bold text-xs shadow-sm ring-2 ring-teal-50">
              {displayName.charAt(0).toUpperCase()}
            </div>
          )}
        </button>
      </div>
    </header>
  );
}
