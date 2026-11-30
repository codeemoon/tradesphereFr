import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/auth/LoginPage';
import DashboardLayout from './pages/dashboard/DashboardLayout';
import ProductPage from './pages/dashboard/ProductPage';
import AdminUserRegistrationPage from './pages/dashboard/AdminUserRegistrationPage';
import PromoterPage from './pages/promoters/PromoterPage';
import PromoterRetailersPage from './pages/promoters/PromoterRetailersPage';
import RetailerPage from './pages/retailers/RetailerPage';
import KnowYourShopsPage from './pages/retailers/KnowYourShopsPage';
import MyBeatsPage from './pages/dashboard/MyBeatsPage';
import BeatManagementPage from './pages/dashboard/BeatManagementPage';
import OutletManagementPage from './pages/dashboard/OutletManagementPage';
import TerritoryManagementPage from './pages/dashboard/TerritoryManagementPage';
import VisitPlanningPage from './pages/dashboard/VisitPlanningPage';
import VisitorAttendancePage from './pages/dashboard/VisitorAttendancePage';
import ProfilePage from './pages/dashboard/ProfilePage';
import OrdersPage from './pages/dashboard/OrdersPage';
import { getDefaultPath } from './routeConfig';

function RequireRole({ roles, adminOnly, children }) {
  const { user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const role = currentUser?.role;

  if (adminOnly && role !== 'ADMIN') return <Navigate to={getDefaultPath(currentUser)} replace />;
  if (roles && !roles.includes(role)) return <Navigate to={getDefaultPath(currentUser)} replace />;
  return children;
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F3F6F9] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#0D9488] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  const currentUser = user?.user || user;
  const defaultPath = getDefaultPath(currentUser);

  return (
    <Routes>
      <Route path="/login" element={<Navigate to={defaultPath} replace />} />

      <Route element={<DashboardLayout />}>
        <Route index element={<Navigate to={defaultPath} replace />} />
        <Route path="/products" element={<ProductPage />} />
        <Route path="/promoters" element={<PromoterPage />} />
        <Route path="/promoters/retailers" element={<PromoterRetailersPage />} />
        <Route path="/retailers" element={<RetailerPage />} />
        <Route path="/retailers/shops" element={<KnowYourShopsPage />} />
        <Route path="/profile" element={<ProfilePage />} />

        <Route path="/my-beats" element={
          <RequireRole roles={['PROMOTER', 'SALES_REPRESENTATIVE', 'SUPERVISOR']}>
            <MyBeatsPage />
          </RequireRole>
        } />
        <Route path="/plan-visits" element={
          <RequireRole roles={['PROMOTER', 'SALES_REPRESENTATIVE', 'SUPERVISOR', 'SALES_OFFICER']}>
            <VisitPlanningPage />
          </RequireRole>
        } />
        <Route path="/orders" element={
          <RequireRole roles={['ADMIN', 'NATIONAL_HEAD', 'REGIONAL_MANAGER', 'AREA_MANAGER', 'SALES_OFFICER', 'SUPERVISOR', 'SALES_REPRESENTATIVE']}>
            <OrdersPage />
          </RequireRole>
        } />
        <Route path="/beats" element={
          <RequireRole roles={['ADMIN', 'SALES_OFFICER', 'SUPERVISOR']}>
            <BeatManagementPage />
          </RequireRole>
        } />
        <Route path="/outlets" element={
          <RequireRole roles={['ADMIN', 'PROMOTER', 'SALES_REPRESENTATIVE', 'SUPERVISOR', 'SALES_OFFICER']}>
            <OutletManagementPage />
          </RequireRole>
        } />
        <Route path="/territories" element={
          <RequireRole adminOnly><TerritoryManagementPage /></RequireRole>
        } />
        <Route path="/visitor-attendance" element={
          <RequireRole adminOnly><VisitorAttendancePage /></RequireRole>
        } />
        <Route path="/register-user" element={
          <RequireRole adminOnly><AdminUserRegistrationPage /></RequireRole>
        } />

        <Route path="*" element={<Navigate to={defaultPath} replace />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
