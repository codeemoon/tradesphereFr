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
import MyBeatsPage from './MyBeatsPage';
import BeatManagementPage from './BeatManagementPage';
import OutletManagementPage from './OutletManagementPage';
import TerritoryManagementPage from './TerritoryManagementPage';
import VisitPlanningPage from './VisitPlanningPage';
import VisitorAttendancePage from './VisitorAttendancePage';
import ProfilePage from './ProfilePage';
import OrdersPage from './OrdersPage';

export default function DashboardPage() {
  const { user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const isAdmin = currentUser?.role === 'ADMIN';
  const isFieldUser = ['PROMOTER', 'SALES_REPRESENTATIVE'].includes(currentUser?.role);
  const canUseVisits = ['PROMOTER', 'SALES_REPRESENTATIVE', 'SUPERVISOR', 'SALES_OFFICER']
    .includes(currentUser?.role);
  const canViewOrders = [
    'ADMIN',
    'NATIONAL_HEAD',
    'REGIONAL_MANAGER',
    'AREA_MANAGER',
    'SALES_OFFICER',
    'SUPERVISOR',
    'SALES_REPRESENTATIVE',
    'PROMOTER',
  ].includes(currentUser?.role);
  const canViewMyBeats = isFieldUser || currentUser?.role === 'SUPERVISOR';
  const canManageBeats = ['ADMIN', 'SALES_OFFICER', 'SUPERVISOR'].includes(currentUser?.role);
  const canAccessOutlets = ['ADMIN', 'PROMOTER', 'SALES_REPRESENTATIVE', 'SUPERVISOR', 'SALES_OFFICER']
    .includes(currentUser?.role);
  const [activeTab, setActiveTab] = useState(() => {
    const savedTab = localStorage.getItem('dashboardActiveTab');
    const validTabs = ['Products', 'Promoters', 'Get your Retailers', 'Retailers', 'Know your shops'];
    if (canViewMyBeats) {
      if (savedTab === 'Orders' && canViewOrders) return savedTab;
      if (savedTab === 'Outlets') return savedTab;
      if (savedTab === 'Plan Visits' && canUseVisits) return savedTab;
      return savedTab === 'My Profile' ? savedTab : 'My Beats';
    }
    if (savedTab === 'My Profile') return savedTab;
    if (savedTab === 'Visitor Attendance' && isAdmin) return savedTab;
    if (savedTab === 'Beats' && canManageBeats) return savedTab;
    if (savedTab === 'Outlets' && canAccessOutlets) return savedTab;
    if (savedTab === 'Territories' && isAdmin) return savedTab;
    if (savedTab === 'Orders' && canViewOrders) return savedTab;
    if (validTabs.includes(savedTab) || (savedTab === 'Register User' && isAdmin)) {
      return savedTab;
    }
    return 'Products';
  });
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    const storedValue = localStorage.getItem('dashboardSidebarOpen');
    return storedValue === null ? true : storedValue === 'true';
  });
  const [previousTab, setPreviousTab] = useState(() => (
    isFieldUser ? 'My Beats' : 'Products'
  ));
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
    if (tab === 'My Profile') {
      setActiveTab(tab);
      return;
    }
    if (tab === 'Visitor Attendance' && !isAdmin) return;
    if (tab === 'Register User' && !isAdmin) return;
    if (tab === 'Beats' && !canManageBeats) return;
    if (tab === 'Outlets' && !canAccessOutlets) return;
    if (tab === 'Territories' && !isAdmin) return;
    if (tab === 'My Beats' && !canViewMyBeats) return;
    if (tab === 'Plan Visits' && !canUseVisits) return;
    if (tab === 'Orders' && !canViewOrders) return;
    if (tab !== 'Register User' && tab !== 'Beats' && tab !== 'Outlets' && tab !== 'Territories'
      && tab !== 'Visitor Attendance' && tab !== 'Products' && tab !== 'Promoters'
      && tab !== 'Get your Retailers' && tab !== 'Retailers' && tab !== 'Know your shops'
      && tab !== 'My Beats' && tab !== 'Plan Visits' && tab !== 'Orders') return;
    if (tab !== 'My Profile') setPreviousTab(activeTab);
    setActiveTab(tab);
  };

  const handleOpenProfile = () => {
    if (activeTab !== 'My Profile') setPreviousTab(activeTab);
    setActiveTab('My Profile');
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
            onOpenProfile={handleOpenProfile}
          />

          {/* Scrollable Content Body — switches page content based on active sidebar tab */}
          {activeTab === 'My Profile' ? (
            <ProfilePage currentUser={currentUser} onBack={() => setActiveTab(previousTab)} />
          ) : activeTab === 'Register User' && isAdmin ? (
            <AdminUserRegistrationPage currentUser={currentUser} onSubmit={handleCreateUser} />
          )           : activeTab === 'Beats' && canManageBeats ? (
            <BeatManagementPage />
          ) : activeTab === 'Outlets' && canAccessOutlets ? (
            <OutletManagementPage />
          ) : activeTab === 'Territories' && isAdmin ? (
            <TerritoryManagementPage />
          ) : activeTab === 'Visitor Attendance' && isAdmin ? (
            <VisitorAttendancePage />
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
          ) : activeTab === 'My Beats' && canViewMyBeats ? (
            <MyBeatsPage currentUser={currentUser} />
          ) : activeTab === 'Plan Visits' && canUseVisits ? (
            <VisitPlanningPage currentUser={currentUser} />
          ) : activeTab === 'Orders' && canViewOrders ? (
            <OrdersPage currentUser={currentUser} />
          ) : (
            <ProductPage />
          )}
        </div>
      </div>

    </div>
  );
}
