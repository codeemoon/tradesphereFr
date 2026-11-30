import { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from '../../components/layout/Sidebar';
import Header from '../../components/layout/Header';
import { getTabNameFromPath } from '../../routeConfig';

export default function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    const storedValue = localStorage.getItem('dashboardSidebarOpen');
    return storedValue === null ? true : storedValue === 'true';
  });

  useEffect(() => {
    localStorage.setItem('dashboardSidebarOpen', sidebarOpen);
  }, [sidebarOpen]);

  const activePage = getTabNameFromPath(location.pathname);

  return (
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden">
      <div className={`relative flex-shrink-0 transition-all duration-300 ease-in-out overflow-hidden ${sidebarOpen ? 'w-64' : 'w-0'} h-full`}>
        <Sidebar
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        />
      </div>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <Header
            activePage={activePage}
            sidebarOpen={sidebarOpen}
            onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
            onOpenProfile={() => navigate('/profile')}
          />
          <Outlet />
        </div>
      </div>
    </div>
  );
}
