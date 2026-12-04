import { useState, useEffect, useCallback } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from '../../components/layout/Sidebar';
import Header from '../../components/layout/Header';
import { getTabNameFromPath } from '../../routeConfig';

function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < breakpoint);
  useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    const handler = (e) => setIsMobile(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, [breakpoint]);
  return isMobile;
}

export default function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const [sidebarOpen, setSidebarOpen] = useState(() => {
    if (window.innerWidth < 768) return false;
    const storedValue = localStorage.getItem('dashboardSidebarOpen');
    return storedValue === null ? true : storedValue === 'true';
  });

  useEffect(() => {
    if (!isMobile) localStorage.setItem('dashboardSidebarOpen', sidebarOpen);
  }, [sidebarOpen, isMobile]);

  useEffect(() => {
    if (isMobile) setSidebarOpen(false);
  }, [location.pathname, isMobile]);

  const toggleSidebar = useCallback(() => setSidebarOpen((prev) => !prev), []);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  const activePage = getTabNameFromPath(location.pathname);

  return (
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden">
      {isMobile && sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] transition-opacity"
          onClick={closeSidebar}
        />
      )}

      <div
        className={`
          ${isMobile
            ? `fixed inset-y-0 left-0 z-50 w-64 transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`
            : `relative flex-shrink-0 transition-all duration-300 ease-in-out overflow-hidden ${sidebarOpen ? 'w-64' : 'w-0'} h-full`
          }
        `}
      >
        <Sidebar
          sidebarOpen={sidebarOpen}
          onToggleSidebar={toggleSidebar}
          onCloseSidebar={closeSidebar}
          isMobile={isMobile}
        />
      </div>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header
          activePage={activePage}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={toggleSidebar}
          onOpenProfile={() => navigate('/profile')}
          isMobile={isMobile}
        />
        <Outlet />
      </div>
    </div>
  );
}
