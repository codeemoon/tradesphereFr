import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Filter, UserCheck, UserPlus, HelpCircle, LogOut, Globe, ChevronLeft } from 'lucide-react';

export const navItems = [
  { id: 'employees', name: 'Employees', icon: UserCheck },
  { id: 'products', name: 'Products', icon: Filter },
  { id: 'promoters', name: 'Promoters', icon: UserPlus },
];

export default function Sidebar({ activeTab, setActiveTab, sidebarOpen, onToggleSidebar }) {
  const { logout } = useAuth();

  return (
    <aside className="w-64 bg-[#1E293B] text-slate-300 flex flex-col justify-between shrink-0 min-h-screen select-none border-r border-slate-800 transition-all duration-300 ease-in-out">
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
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.name;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab && setActiveTab(item.name)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#334155] text-white shadow-sm font-semibold border-l-4 border-[#0D9488]'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60 cursor-pointer'
                }`}
              >
                <div className={`p-1.5 rounded-lg ${isActive ? 'bg-[#0D9488] text-white' : 'text-slate-400'}`}>
                  <Icon className="w-4 h-4 shrink-0" />
                </div>
                <span>{item.name}</span>
              </button>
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
