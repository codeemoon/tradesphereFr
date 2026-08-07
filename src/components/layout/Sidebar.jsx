import React from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutGrid,
  Filter,
  Users,
  UserCheck,
  BarChart3,
  HelpCircle,
  LogOut,
  Globe,
} from 'lucide-react';

export default function Sidebar({ activeTab = 'Employees', setActiveTab }) {
  const { logout } = useAuth();

  const navItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutGrid, disabled: true },
    { id: 'leads', name: 'Leads', icon: Filter, disabled: true },
    { id: 'customers', name: 'Customers', icon: Users, disabled: true },
    { id: 'employees', name: 'Employees', icon: UserCheck, active: true },
    { id: 'analytics', name: 'Analytics', icon: BarChart3, disabled: true },
  ];

  return (
    <aside className="w-64 bg-[#1E293B] text-slate-300 flex flex-col justify-between shrink-0 min-h-screen select-none border-r border-slate-800">
      {/* Top Header & Brand */}
      <div>
        {/* Brand Logo */}
        <div className="p-6 flex items-center gap-3 border-b border-slate-800/80">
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

        {/* Navigation Menu */}
        <nav className="p-4 space-y-1.5 mt-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.active || activeTab === item.name;

            return (
              <button
                key={item.id}
                onClick={() => !item.disabled && setActiveTab && setActiveTab(item.name)}
                disabled={item.disabled}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#334155] text-white shadow-sm font-semibold border-l-4 border-[#0D9488]'
                    : item.disabled
                    ? 'text-slate-500 cursor-not-allowed opacity-75'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60 cursor-pointer'
                }`}
              >
                <div
                  className={`p-1.5 rounded-lg ${
                    isActive ? 'bg-[#0D9488] text-white' : 'text-slate-400'
                  }`}
                >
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
