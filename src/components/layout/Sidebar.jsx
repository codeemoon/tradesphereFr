import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Filter, UserPlus, Store, HelpCircle, LogOut, Globe, ChevronDown, ChevronRight } from 'lucide-react';

const navItems = [
  { id: 'register-user', name: 'Register User', icon: UserPlus, adminOnly: true },
  { id: 'products', name: 'Products', icon: Filter },
  {
    id: 'promoters',
    name: 'Promoters',
    icon: UserPlus,
    children: [{ id: 'get-your-retailers', name: 'Get your Retailers', icon: Store }],
  },
  {
    id: 'retailers',
    name: 'Retailers',
    icon: Store,
    children: [{ id: 'know-your-shops', name: 'Know your shops', icon: Store }],
  },
];

export default function Sidebar({ activeTab, setActiveTab }) {
  const { logout, user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const isAdmin = currentUser?.role === 'ADMIN';
  const visibleNavItems = navItems.filter((item) => !item.adminOnly || isAdmin);
  const [userToggledPromoters, setUserToggledPromoters] = useState(null);
  const [userToggledRetailers, setUserToggledRetailers] = useState(null);

  const promotersExpanded =
    userToggledPromoters !== null
      ? userToggledPromoters
      : activeTab === 'Promoters' || activeTab === 'Get your Retailers';

  const retailersExpanded =
    userToggledRetailers !== null
      ? userToggledRetailers
      : activeTab === 'Retailers' || activeTab === 'Know your shops';

  const handleParentClick = (item) => {
    setActiveTab && setActiveTab(item.name);
    if (item.id === 'promoters') {
      setUserToggledPromoters(!promotersExpanded);
    } else if (item.id === 'retailers') {
      setUserToggledRetailers(!retailersExpanded);
    }
  };

  return (
    <aside className="w-64 bg-[#1E293B] text-slate-300 flex flex-col justify-between shrink-0 h-full select-none border-r border-slate-800 transition-all duration-300 ease-in-out">
      {/* Top Header & Brand */}
      <div>
        {/* Brand Logo */}
        <div className="p-6 flex items-center justify-between gap-3 border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0D9488]/20 border border-[#0D9488]/40 flex items-center justify-center text-[#0D9488]">
              <Globe className="w-5 h-5 shrink-0" />
            </div>
            <div>
              <h1 className="font-bold text-white tracking-tight text-lg leading-tight">
                TradeSphere
              </h1>
              <p className="text-[11px] text-slate-400 font-medium">Enterprise CRM</p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="p-4 space-y-1.5 mt-2">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.name;
            const hasChildren = Boolean(item.children && item.children.length > 0);
            const isExpanded =
              hasChildren &&
              (item.id === 'promoters' ? promotersExpanded : item.id === 'retailers' ? retailersExpanded : false);

            return (
              <div key={item.id} className="space-y-1">
                <button
                  onClick={() => handleParentClick(item)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#334155] text-white shadow-sm font-semibold border-l-4 border-[#0D9488]'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div className={`p-1.5 rounded-lg ${isActive ? 'bg-[#0D9488] text-white' : 'text-slate-400'}`}>
                      <Icon className="w-4 h-4 shrink-0" />
                    </div>
                    <span>{item.name}</span>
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
                      isExpanded ? 'max-h-40 opacity-100 mt-1 space-y-1' : 'max-h-0 opacity-0 mt-0 pointer-events-none'
                    }`}
                  >
                    {item.children.map((child) => {
                      const ChildIcon = child.icon;
                      const isChildActive = activeTab === child.name;

                      return (
                        <button
                          key={child.id}
                          onClick={() => setActiveTab && setActiveTab(child.name)}
                          className={`w-full flex items-center gap-2.5 pl-9 pr-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                            isChildActive
                              ? 'bg-[#0D9488]/20 text-[#0D9488] border-l-2 border-[#0D9488]'
                              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 cursor-pointer'
                          }`}
                        >
                          <ChildIcon className="w-3.5 h-3.5 shrink-0 text-[#0D9488]" />
                          <span>{child.name}</span>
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

      {/* Bottom Menu */}
      <div className="p-4 border-t border-slate-800/80 space-y-1">
        <button
          onClick={() => alert('TradeSphere Help Center & Support Documentation')}
          className="w-full flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors cursor-pointer"
        >
          <HelpCircle className="w-4 h-4 shrink-0 text-slate-400" />
          <span>Help Center</span>
        </button>

        <button
          onClick={logout}
          className="w-full flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0 text-rose-400" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
