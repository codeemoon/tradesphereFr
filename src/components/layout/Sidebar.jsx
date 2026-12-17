import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Filter, UserPlus, HelpCircle, LogOut, ChevronDown, ChevronRight, MapPinned, Route, MapPin, Map, CalendarDays, ClipboardList, ShoppingCart, Tag, UploadCloud, FolderTree, Box, Truck, Warehouse, X, IndianRupee, Users, LayoutDashboard } from 'lucide-react';
import gsap from 'gsap';

const navItems = [
  // --- Dashboard ---
  { id: 'dashboard', name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, adminOnly: true },

  // --- Daily operations (all roles) ---
  {
    id: 'orders',
    name: 'Orders',
    path: '/orders',
    icon: ShoppingCart,
    roles: ['ADMIN', 'NATIONAL_HEAD', 'REGIONAL_MANAGER', 'AREA_MANAGER', 'SALES_OFFICER', 'SUPERVISOR', 'SALES_REPRESENTATIVE'],
  },
  { id: 'my-beats', name: 'My Beats', path: '/my-beats', icon: MapPinned, roles: ['PROMOTER', 'SALES_REPRESENTATIVE', 'SUPERVISOR'] },
  {
    id: 'plan-visits',
    name: 'Plan Visits',
    path: '/plan-visits',
    icon: CalendarDays,
    roles: ['PROMOTER', 'SALES_REPRESENTATIVE', 'SUPERVISOR', 'SALES_OFFICER'],
  },

  // --- Core management ---
  { id: 'beats', name: 'Beats', path: '/beats', icon: Route, roles: ['ADMIN', 'SALES_OFFICER', 'SUPERVISOR'] },
  {
    id: 'outlets',
    name: 'Outlets',
    path: '/outlets',
    icon: MapPin,
    roles: ['ADMIN', 'PROMOTER', 'SALES_REPRESENTATIVE', 'SUPERVISOR', 'SALES_OFFICER'],
  },
  {
    id: 'products',
    name: 'Products',
    path: '/products',
    icon: Filter,
    children: [
      { id: 'product-brands', name: 'Brands', path: '/products/brands', icon: Tag },
      { id: 'product-categories', name: 'Categories', path: '/products/categories', icon: FolderTree },
      { id: 'product-packaging', name: 'Packaging', path: '/products/packaging', icon: Box },
      { id: 'product-pricing', name: 'Price Management', path: '/products/pricing', icon: IndianRupee, adminOnly: true },
    ],
  },
  { id: 'schemes', name: 'Schemes', path: '/schemes', icon: Tag },

  // --- Geography & Supply chain (admin) ---
  { id: 'territories', name: 'Territories', path: '/territories', icon: Map, adminOnly: true },
  { id: 'distributors', name: 'Distributors', path: '/distributors', icon: Truck, adminOnly: true },
  { id: 'warehouses', name: 'Warehouses', path: '/warehouses', icon: Warehouse, adminOnly: true },

  // --- User & Admin tools ---
  { id: 'my-team', name: 'My Team', path: '/my-team', icon: Users, roles: ['NATIONAL_HEAD', 'REGIONAL_MANAGER', 'AREA_MANAGER', 'SALES_OFFICER', 'SUPERVISOR'] },
  { id: 'users', name: 'Users', path: '/users', icon: Users, adminOnly: true },
  { id: 'register-user', name: 'Register User', path: '/register-user', icon: UserPlus, adminOnly: true },
  { id: 'visitor-attendance', name: 'Visitor Attendance', path: '/visitor-attendance', icon: ClipboardList, adminOnly: true },
  { id: 'bulk-upload', name: 'Bulk Upload', path: '/bulk-upload', icon: UploadCloud, adminOnly: true },
];

export default function Sidebar({ sidebarOpen, onToggleSidebar, onCloseSidebar, isMobile }) {
  const { logout, user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const isAdmin = currentUser?.role === 'ADMIN';
  const isFieldUser = ['PROMOTER', 'SALES_REPRESENTATIVE'].includes(currentUser?.role);
  const location = useLocation();
  const navigate = useNavigate();
  const navRef = useRef(null);

  useEffect(() => {
    if (!navRef.current) return;
    const items = navRef.current.querySelectorAll('.sidebar-nav-item');
    if (items.length === 0) return;
    gsap.fromTo(items,
      { opacity: 0, x: -12 },
      { opacity: 1, x: 0, duration: 0.3, stagger: 0.04, ease: 'power2.out' }
    );
  }, [sidebarOpen]);

  const visibleNavItems = navItems.filter((item) => {
    if (item.adminOnly && !isAdmin) return false;
    if (item.fieldOnly && !isFieldUser) return false;
    if (item.roles && !item.roles.includes(currentUser?.role)) return false;
    return true;
  });
  const [userToggledGroups, setUserToggledGroups] = useState({});

  const isGroupExpanded = (item) => {
    if (!item.children?.length) return false;
    if (userToggledGroups[item.id] !== undefined) return userToggledGroups[item.id];
    return location.pathname === item.path || item.children.some((child) => location.pathname === child.path);
  };

  const handleParentClick = (item) => {
    navigate(item.path);
    if (item.children?.length) {
      const nextExpanded = !isGroupExpanded(item);
      setUserToggledGroups((prev) => ({ ...prev, [item.id]: nextExpanded }));
    }
    if (isMobile && !item.children?.length) onCloseSidebar?.();
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <aside className="flex h-full min-h-0 w-64 shrink-0 flex-col overflow-hidden border-r border-slate-800 bg-[#1E293B] text-slate-300 select-none transition-all duration-300 ease-in-out">
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-800/80 px-4 py-4">
          <div className="flex items-center gap-3">
            <img src="/icons/Tradesphere-mark.png" alt="TradeSphere" className="w-9 h-9 shrink-0" />
            <div>
              <h1 className="font-bold text-white tracking-tight text-base leading-tight">
                TradeSphere
              </h1>
              <p className="text-[10px] text-slate-400 font-medium">Enterprise CRM</p>
            </div>
          </div>
          {isMobile && (
            <button
              type="button"
              onClick={onCloseSidebar}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <nav ref={navRef} className="sidebar-nav-scroll mt-1 min-h-0 flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            const hasChildren = Boolean(item.children && item.children.length > 0);
            const isExpanded = isGroupExpanded(item);

            return (
              <div key={item.id} className="sidebar-nav-item space-y-0.5">
                <button
                  onClick={() => handleParentClick(item)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#334155] text-white shadow-sm font-semibold border-l-4 border-[#0D9488]'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-1 rounded-lg ${isActive ? 'bg-[#0D9488] text-white' : 'text-slate-400'}`}>
                      <Icon className="w-4 h-4 shrink-0" />
                    </div>
                    <span className="truncate">{item.name}</span>
                  </div>

                  {hasChildren && (
                    <div className="text-slate-400">
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4 shrink-0 transition-transform duration-200" />
                      ) : (
                        <ChevronRight className="w-4 h-4 shrink-0 transition-transform duration-200" />
                      )}
                    </div>
                  )}
                </button>

                {/* Slide-down child items container */}
                {hasChildren && (
                  <div
                    className={`overflow-hidden transition-all duration-300 ease-in-out ${
                      isExpanded ? 'max-h-52 opacity-100 mt-1 space-y-1' : 'max-h-0 opacity-0 mt-0 pointer-events-none'
                    }`}
                  >
                    {item.children.map((child) => {
                      const ChildIcon = child.icon;
                      const isChildActive = location.pathname === child.path;

                      return (
                        <button
                          key={child.id}
                          onClick={() => { navigate(child.path); if (isMobile) onCloseSidebar?.(); }}
                          className={`w-full flex items-center gap-2.5 pl-9 pr-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                            isChildActive
                              ? 'bg-[#0D9488]/20 text-[#0D9488] border-l-2 border-[#0D9488]'
                              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 cursor-pointer'
                          }`}
                        >
                          <ChildIcon className="w-3.5 h-3.5 shrink-0 text-[#0D9488]" />
                          <span className="truncate">{child.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      <div className="shrink-0 space-y-0.5 border-t border-slate-800/80 px-3 py-3">
        <button
          onClick={() => alert('TradeSphere Help Center & Support Documentation')}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors cursor-pointer"
        >
          <HelpCircle className="w-4 h-4 shrink-0 text-slate-400" />
          <span>Help Center</span>
        </button>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0 text-rose-400" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
