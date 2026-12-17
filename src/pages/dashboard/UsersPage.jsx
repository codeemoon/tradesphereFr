import { useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Search, RefreshCw, Users, ChevronDown, Phone, Mail, Shield, User } from 'lucide-react';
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

const ROLE_DOT = {
  ADMIN: 'bg-purple-500',
  NATIONAL_HEAD: 'bg-indigo-500',
  REGIONAL_MANAGER: 'bg-blue-500',
  AREA_MANAGER: 'bg-cyan-500',
  SALES_OFFICER: 'bg-teal-500',
  SUPERVISOR: 'bg-emerald-500',
  SALES_REPRESENTATIVE: 'bg-amber-500',
  PROMOTER: 'bg-orange-500',
};

const STATUS_COLORS = {
  ACTIVE: 'bg-green-50 text-green-700 border-green-200',
  INACTIVE: 'bg-slate-100 text-slate-500 border-slate-200',
  DEACTIVATED: 'bg-rose-50 text-rose-600 border-rose-200',
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
};

const STATUS_DOT = {
  ACTIVE: 'bg-green-500',
  INACTIVE: 'bg-slate-400',
  DEACTIVATED: 'bg-rose-500',
  PENDING: 'bg-amber-500',
};

const ROLE_ORDER = ['ADMIN', 'NATIONAL_HEAD', 'REGIONAL_MANAGER', 'AREA_MANAGER', 'SALES_OFFICER', 'SUPERVISOR', 'SALES_REPRESENTATIVE', 'PROMOTER'];

function UserAvatar({ user, size = 'sm' }) {
  const dim = size === 'lg' ? 'h-16 w-16 text-xl' : 'h-9 w-9 text-sm';
  const initial = (user.fullName || user.userName || '?').charAt(0).toUpperCase();
  const dot = ROLE_DOT[user.role] || 'bg-slate-400';

  if (user.profileImageUrl) {
    return (
      <div className="relative shrink-0">
        <img src={user.profileImageUrl} alt="" className={`${dim} rounded-full object-cover ring-2 ring-white shadow-sm`} />
        {size === 'sm' && <div className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white ${STATUS_DOT[user.status] || 'bg-slate-400'}`} />}
      </div>
    );
  }
  return (
    <div className="relative shrink-0">
      <div className={`${dim} flex items-center justify-center rounded-full bg-gradient-to-br from-slate-100 to-slate-200 font-bold text-slate-500 ring-2 ring-white shadow-sm`}>
        {initial}
      </div>
      {size === 'sm' && <div className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white ${STATUS_DOT[user.status] || 'bg-slate-400'}`} />}
    </div>
  );
}

function ExpandedDetails({ user }) {
  return (
    <div className="bg-slate-50/60 px-5 sm:px-8 py-6 border-t border-slate-100">
      <div className="flex flex-col sm:flex-row gap-6 sm:gap-10">
        {/* Profile pic */}
        <div className="flex flex-col items-center gap-3 sm:min-w-[120px]">
          <UserAvatar user={user} size="lg" />
          <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold ${STATUS_COLORS[user.status] || 'bg-slate-50 text-slate-600 border-slate-200'}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[user.status] || 'bg-slate-400'}`} />
            {user.status || '—'}
          </span>
        </div>

        {/* Details grid */}
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-5">
          <DetailItem icon={User} label="Username" value={user.userName} />
          <DetailItem icon={Mail} label="Email" value={user.email} />
          <DetailItem icon={Phone} label="Phone" value={user.phoneNumber} />
          <DetailItem icon={Shield} label="Role" value={ROLE_LABELS[user.role] || user.role} />
          <DetailItem icon={Users} label="Manager" value={user.managerName} sub={user.managerRole ? ROLE_LABELS[user.managerRole] || user.managerRole : null} />
        </div>
      </div>
    </div>
  );
}

function DetailItem({ icon: Icon, label, value, sub }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-0.5">{label}</p>
        <p className="text-sm font-medium text-slate-700 truncate">{value || '—'}</p>
        {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

function UserRow({ user, isExpanded, onToggle }) {
  const contentRef = useRef(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (contentRef.current) {
      setHeight(isExpanded ? contentRef.current.scrollHeight : 0);
    }
  }, [isExpanded]);

  return (
    <div className={`transition-colors duration-200 ${isExpanded ? 'bg-white' : 'hover:bg-slate-50/60'}`}>
      {/* Collapsed row */}
      <button type="button" onClick={onToggle}
        className="w-full flex items-center gap-3 sm:gap-4 px-4 sm:px-6 py-3.5 text-left cursor-pointer group">
        <UserAvatar user={user} />

        <div className="flex-1 min-w-0 grid grid-cols-[1fr_auto_auto] sm:grid-cols-[1.2fr_1fr_0.8fr] items-center gap-2 sm:gap-4">
          {/* Name */}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">{user.fullName || '—'}</p>
            <p className="text-xs text-slate-400 truncate hidden sm:block">{user.email || user.userName || ''}</p>
          </div>

          {/* Role */}
          <div className="hidden sm:block">
            <span className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
              {ROLE_LABELS[user.role] || user.role || '—'}
            </span>
          </div>

          {/* Status */}
          <div className="sm:block">
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${STATUS_COLORS[user.status] || 'bg-slate-50 text-slate-600 border-slate-200'}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[user.status] || 'bg-slate-400'}`} />
              <span className="hidden sm:inline">{user.status || '—'}</span>
            </span>
          </div>
        </div>

        {/* Expand arrow */}
        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-all duration-300 ${isExpanded ? 'bg-[#0D9488] text-white rotate-180 shadow-md shadow-teal-600/20' : 'bg-slate-100 text-slate-400 group-hover:bg-slate-200 group-hover:text-slate-600'}`}>
          <ChevronDown className="h-4 w-4" />
        </div>
      </button>

      {/* Expandable content */}
      <div className="overflow-hidden transition-all duration-300 ease-in-out" style={{ maxHeight: height }}>
        <div ref={contentRef}>
          <ExpandedDetails user={user} />
        </div>
      </div>
    </div>
  );
}

export default function UsersPage() {
  const { user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const isAdmin = currentUser?.role === 'ADMIN';

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [expandedId, setExpandedId] = useState(null);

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
      <div className="mx-auto max-w-[1200px]">

        {/* Header */}
        <div className="mb-5 sm:mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">Users</h1>
            <p className="mt-1 text-xs text-slate-500">
              {users.length} user{users.length !== 1 ? 's' : ''} registered in your organization
            </p>
          </div>
          <button type="button" onClick={fetchUsers} disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:border-slate-300 disabled:opacity-60">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>

        {/* Search + filters */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, username, email, phone..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none transition-all hover:border-slate-300 focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/15" />
          </div>
          <div className="relative">
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}
              className="appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-9 py-2.5 text-sm font-medium text-slate-700 outline-none transition-all hover:border-slate-300 focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/15 cursor-pointer">
              {roles.map((r) => (
                <option key={r} value={r}>{r === 'ALL' ? 'All Roles' : ROLE_LABELS[r] || r}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>
          <div className="relative">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
              className="appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-9 py-2.5 text-sm font-medium text-slate-700 outline-none transition-all hover:border-slate-300 focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/15 cursor-pointer">
              {statuses.map((s) => (
                <option key={s} value={s}>{s === 'ALL' ? 'All Status' : s}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>
        </div>

        {/* Users list */}
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-16 text-center">
            <div className="mx-auto mb-3 h-9 w-9 rounded-full border-[3px] border-[#0D9488] border-t-transparent animate-spin" />
            <p className="text-sm font-semibold text-slate-500">Loading users...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-16 text-center">
            <Users className="mx-auto mb-3 h-10 w-10 text-slate-200" />
            <p className="text-sm font-bold text-slate-700">No users found</p>
            <p className="mt-1 text-xs text-slate-400">Try adjusting your search or filters.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {/* Table header */}
            <div className="hidden sm:flex items-center gap-4 px-6 py-3 bg-slate-50/80 border-b border-slate-100 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              <div className="w-9" />
              <div className="flex-1 grid grid-cols-[1.2fr_1fr_0.8fr] gap-4">
                <span>Name</span>
                <span>Role</span>
                <span>Status</span>
              </div>
              <div className="w-8" />
            </div>

            {/* Rows */}
            <div className="divide-y divide-slate-100">
              {filtered.map((user) => (
                <UserRow
                  key={user.id || user.userName}
                  user={user}
                  isExpanded={expandedId === (user.id || user.userName)}
                  onToggle={() => setExpandedId(expandedId === (user.id || user.userName) ? null : (user.id || user.userName))}
                />
              ))}
            </div>

            {/* Footer */}
            <div className="border-t border-slate-100 bg-slate-50/60 px-6 py-3 text-xs font-medium text-slate-400">
              Showing {filtered.length} of {users.length} user{users.length !== 1 ? 's' : ''}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
