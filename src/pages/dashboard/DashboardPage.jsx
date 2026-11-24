import { useState, useEffect } from 'react';
import Sidebar from '../../components/layout/Sidebar';
import Header from '../../components/layout/Header';
import { useAuth } from '../../context/AuthContext';
import ProductPage from './ProductPage';
import AdminUserRegistrationPage from './AdminUserRegistrationPage';
import PromoterPage from '../promoters/PromoterPage';
import PromoterRetailersPage from '../promoters/PromoterRetailersPage';
import RetailerPage from '../retailers/RetailerPage';
import KnowYourShopsPage from '../retailers/KnowYourShopsPage';
import { employeeService } from '../../services/employeeService';

export default function DashboardPage() {
  const { user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const isAdmin = currentUser?.role === 'ADMIN';
  const [activeTab, setActiveTab] = useState(() => {
    const savedTab = localStorage.getItem('dashboardActiveTab');
    const validTabs = ['Products', 'Promoters', 'Get your Retailers', 'Retailers', 'Know your shops'];
    if (validTabs.includes(savedTab) || (savedTab === 'Register User' && isAdmin)) {
      return savedTab;
    }
    return 'Products';
  });
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    const storedValue = localStorage.getItem('dashboardSidebarOpen');
    return storedValue === null ? true : storedValue === 'true';
  });
  useEffect(() => {
    localStorage.setItem('dashboardActiveTab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem('dashboardSidebarOpen', sidebarOpen);
  }, [sidebarOpen]);

  const handleCreateUser = async (formData) => {
    return await employeeService.createEmployee(formData);
  };

  const handleSetActiveTab = (tab) => {
    if (tab === 'Register User' && !isAdmin) return;
    if (tab !== 'Register User' && tab !== 'Products' && tab !== 'Promoters'
      && tab !== 'Get your Retailers' && tab !== 'Retailers' && tab !== 'Know your shops') return;
    setActiveTab(tab);
  };

  return (
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden">
      {/* Sidebar Navigation */}
      <div className={`relative flex-shrink-0 transition-all duration-300 ease-in-out overflow-hidden ${sidebarOpen ? 'w-64' : 'w-0'} h-full`}>
        <Sidebar
          activeTab={activeTab}
          setActiveTab={handleSetActiveTab}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        />
      </div>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Top Header */}
          <Header
            activePage={activeTab}
            sidebarOpen={sidebarOpen}
            onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          />

          {/* Scrollable Content Body — switches page content based on active sidebar tab */}
          {activeTab === 'Register User' && isAdmin ? (
            <AdminUserRegistrationPage currentUser={currentUser} onSubmit={handleCreateUser} />
          ) : activeTab === 'Products' ? (
            <ProductPage />
          ) : activeTab === 'Promoters' ? (
            <PromoterPage />
          ) : activeTab === 'Get your Retailers' ? (
            <PromoterRetailersPage />
          ) : activeTab === 'Retailers' ? (
            <RetailerPage />
          ) : activeTab === 'Know your shops' ? (
            <KnowYourShopsPage />
          ) : (
            <ProductPage />
          )}
        </div>
      </div>

    </div>
  );
}
