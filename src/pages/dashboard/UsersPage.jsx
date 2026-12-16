import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Search, RefreshCw, Users, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { employeeService } from '../../services/employeeService';

const ROLE_LABELS = {
  ADMIN: 'Admin',
  NATIONAL_HEAD: 'National Head',
  REGIONAL_MANAGER: 'Regional Manager',
  AREA_MANAGER: 'Area Manager',
  SALES_OFFICER: 'Sales Officer',
  SUPERVISOR: 'Supervisor',
  SALES_REPRESENTATIVE: 'Sales Rep',
  PROMOTER: 'Promoter',
};

const ROLE_COLORS = {
  ADMIN: 'bg-purple-50 text-purple-700 border-purple-200',
  NATIONAL_HEAD: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  REGIONAL_MANAGER: 'bg-blue-50 text-blue-700 border-blue-200',
  AREA_MANAGER: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  SALES_OFFICER: 'bg-teal-50 text-teal-700 border-teal-200',
  SUPERVISOR: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  SALES_REPRESENTATIVE: 'bg-amber-50 text-amber-700 border-amber-200',
  PROMOTER: 'bg-orange-50 text-orange-700 border-orange-200',
};

const STATUS_COLORS = {
  ACTIVE: 'bg-green-50 text-green-700 border-green-200',
  INACTIVE: 'bg-slate-100 text-slate-500 border-slate-200',
  DEACTIVATED: 'bg-rose-50 text-rose-600 border-rose-200',
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
};

export default function UsersPage() {
  const { user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const isAdmin = currentUser?.role === 'ADMIN';

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const list = await employeeService.getAllEmployees();
      setUsers(Array.isArray(list) ? list : []);
    } catch (err) {
      toast.error(err.message || 'Unable to load users.');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const roles = useMemo(() => {
    const set = new Set(users.map((u) => u.role).filter(Boolean));
    return ['ALL', ...Array.from(set).sort()];
  }, [users]);

  const statuses = useMemo(() => {
    const set = new Set(users.map((u) => u.status).filter(Boolean));
    return ['ALL', ...Array.from(set).sort()];
  }, [users]);

  const filtered = useMemo(() => {
    let list = users;
    if (roleFilter !== 'ALL') list = list.filter((u) => u.role === roleFilter);
    if (statusFilter !== 'ALL') list = list.filter((u) => u.status === statusFilter);
    const q = search.toLowerCase().trim();
    if (q) {
      list = list.filter((u) =>
        [u.fullName, u.userName, u.email, u.phoneNumber, u.role, u.id].some((v) => v?.toLowerCase().includes(q))
      );
    }
    const ROLE_ORDER = ['ADMIN', 'NATIONAL_HEAD', 'REGIONAL_MANAGER', 'AREA_MANAGER', 'SALES_OFFICER', 'SUPERVISOR', 'SALES_REPRESENTATIVE', 'PROMOTER'];
    list = [...list].sort((a, b) => {
      const ai = ROLE_ORDER.indexOf(a.role);
      const bi = ROLE_ORDER.indexOf(b.role);
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    });
    return list;
  }, [users, search, roleFilter, statusFilter]);

  if (!isAdmin) {
    return (
      <main className="flex-1 p-3 sm:p-5 lg:p-8">
        <p className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
          User management is available to administrators only.
        </p>
      </main>
    );
  }

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 lg:p-8 scrollbar-thin">
      <div className="mx-auto max-w-[1400px]">
        {/* Header */}
        <div className="mb-4 sm:mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-slate-900">Users</h1>
            <p className="mt-1 text-xs text-slate-500">View and manage all registered users.</p>
          </div>
          <button type="button" onClick={fetchUsers} disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>

        {/* Filters Row */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative sm:max-w-xs flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, username, email, phone..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20" />
          </div>
          <div className="relative">
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}
              className="appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-8 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20 cursor-pointer">
              {roles.map((r) => (
                <option key={r} value={r}>{r === 'ALL' ? 'All Roles' : ROLE_LABELS[r] || r}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>
          <div className="relative">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
              className="appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-8 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20 cursor-pointer">
              {statuses.map((s) => (
                <option key={s} value={s}>{s === 'ALL' ? 'All Status' : s}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <div className="w-8 h-8 border-4 border-[#0D9488] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-sm font-semibold text-slate-500">Loading users...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <Users className="mx-auto mb-2 h-8 w-8 text-slate-300" />
            <p className="text-sm font-bold text-slate-700">No users found.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-slate-50 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Username</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Manager</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((user) => (
                    <tr key={user.id || user.userName} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {user.fullName || '—'}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">{user.userName || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${ROLE_COLORS[user.role] || 'bg-slate-50 text-slate-600 border-slate-200'}`}>
                          {ROLE_LABELS[user.role] || user.role || '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{user.phoneNumber || '—'}</td>
                      <td className="px-4 py-3 text-slate-600 max-w-[180px] truncate" title={user.email || ''}>{user.email || '—'}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {user.managerName ? (
                          <>
                            {user.managerName}
                            {user.managerRole && <span className="block text-[11px] text-slate-400">{ROLE_LABELS[user.managerRole] || user.managerRole}</span>}
                          </>
                        ) : user.managerId ? (
                          <span className="text-slate-500">{user.managerId}</span>
                        ) : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${STATUS_COLORS[user.status] || 'bg-slate-50 text-slate-600 border-slate-200'}`}>
                          {user.status || '—'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-3 text-xs text-slate-500">
              {filtered.length} user(s) {search.trim() || roleFilter !== 'ALL' || statusFilter !== 'ALL' ? 'matched' : 'total'}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
