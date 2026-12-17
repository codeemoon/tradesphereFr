import { useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Search, RefreshCw, Users, ChevronDown, ChevronRight, Phone, Mail, Shield, User, Clock, Network, List } from 'lucide-react';
import { employeeService } from '../../services/employeeService';
import PageHeader from '../../components/ui/PageHeader';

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

const STATUS_COLORS = {
  ACTIVE: 'bg-green-50 text-green-700 border-green-200',
  INACTIVE: 'bg-slate-100 text-slate-500 border-slate-200',
  DEACTIVATED: 'bg-rose-50 text-rose-600 border-rose-200',
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  PENDING_APPROVAL: 'bg-amber-50 text-amber-700 border-amber-200',
  SUSPENDED: 'bg-rose-50 text-rose-600 border-rose-200',
};

const STATUS_DOT = {
  ACTIVE: 'bg-green-500',
  INACTIVE: 'bg-slate-400',
  DEACTIVATED: 'bg-rose-500',
  PENDING: 'bg-amber-500',
  PENDING_APPROVAL: 'bg-amber-500',
  SUSPENDED: 'bg-rose-500',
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

const ROLE_ORDER = ['ADMIN', 'NATIONAL_HEAD', 'REGIONAL_MANAGER', 'AREA_MANAGER', 'SALES_OFFICER', 'SUPERVISOR', 'SALES_REPRESENTATIVE', 'PROMOTER'];

function UserAvatar({ user, size = 'sm' }) {
  const dim = size === 'lg' ? 'h-16 w-16 text-xl' : 'h-9 w-9 text-sm';
  const initial = (user.fullName || user.userName || '?').charAt(0).toUpperCase();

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

function formatLastLogin(val) {
  if (!val) return '—';
  const d = new Date(val);
  if (isNaN(d)) return '—';
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const day = days[d.getDay()];
  const date = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const time = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  return `${day}, ${date} · ${time}`;
}

function ExpandedDetails({ user }) {
  return (
    <div className="bg-slate-50/60 px-5 sm:px-8 py-6 border-t border-slate-100">
      <div className="flex flex-col sm:flex-row gap-6 sm:gap-10">
        <div className="flex flex-col items-center gap-3 sm:min-w-[120px]">
          <UserAvatar user={user} size="lg" />
          <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold ${STATUS_COLORS[user.status] || 'bg-slate-50 text-slate-600 border-slate-200'}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[user.status] || 'bg-slate-400'}`} />
            {user.status || '—'}
          </span>
        </div>
        <div className="flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-5">
            <DetailItem icon={User} label="Username" value={user.userName} />
            <DetailItem icon={Mail} label="Email" value={user.email} />
            <DetailItem icon={Phone} label="Phone" value={user.phoneNumber} />
            <DetailItem icon={Shield} label="Role" value={ROLE_LABELS[user.role] || user.role} />
            <DetailItem icon={Users} label="Manager" value={user.managerName} sub={user.managerRole ? ROLE_LABELS[user.managerRole] || user.managerRole : null} />
            <DetailItem icon={Clock} label="Last Login" value={formatLastLogin(user.lastLoginAt)} />
          </div>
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

function TeamRow({ user, isExpanded, onToggle }) {
  const contentRef = useRef(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (contentRef.current) {
      setHeight(isExpanded ? contentRef.current.scrollHeight : 0);
    }
  }, [isExpanded]);

  return (
    <div className={`transition-colors duration-200 ${isExpanded ? 'bg-white' : 'hover:bg-slate-50/60'}`}>
      <div className="flex items-center gap-3 sm:gap-4 px-4 sm:px-6 py-3.5 cursor-pointer" onClick={onToggle}>
        <UserAvatar user={user} />

        <div className="flex-1 min-w-0 grid grid-cols-[1fr_auto] sm:grid-cols-[1.5fr_1fr_1fr] items-center gap-2 sm:gap-4">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">{user.fullName || '—'}</p>
            <p className="text-xs text-slate-400 truncate hidden sm:block">{user.email || user.userName || ''}</p>
          </div>

          <div className="hidden sm:block">
            <span className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
              {ROLE_LABELS[user.role] || user.role || '—'}
            </span>
          </div>

          <div className="flex items-center">
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold shrink-0 ${STATUS_COLORS[user.status] || 'bg-slate-50 text-slate-600 border-slate-200'}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[user.status] || 'bg-slate-400'}`} />
              <span className="hidden sm:inline">{user.status || '—'}</span>
            </span>
          </div>
        </div>

        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-all duration-300 ${isExpanded ? 'bg-[#0D9488] text-white rotate-180 shadow-md shadow-teal-600/20' : 'bg-slate-100 text-slate-400'}`}>
          <ChevronDown className="h-4 w-4" />
        </div>
      </div>

      <div className="overflow-hidden transition-all duration-300 ease-in-out" style={{ maxHeight: height }}>
        <div ref={contentRef}>
          <ExpandedDetails user={user} />
        </div>
      </div>
    </div>
  );
}

function buildTree(members, rootManagerId) {
  const byManager = {};
  for (const u of members) {
    const mid = u.managerId || '__root__';
    if (!byManager[mid]) byManager[mid] = [];
    byManager[mid].push(u);
  }
  for (const key of Object.keys(byManager)) {
    byManager[key].sort((a, b) => {
      const ai = ROLE_ORDER.indexOf(a.role);
      const bi = ROLE_ORDER.indexOf(b.role);
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    });
  }
  return byManager;
}

const DEPTH_COLORS = [
  'border-teal-200 bg-white',
  'border-slate-200 bg-slate-50/50',
  'border-slate-200 bg-slate-50/30',
  'border-slate-100 bg-white',
];

function HierarchyCard({ user, childrenMap, depth, expandedId, setExpandedId, collapsedBranches, toggleBranch }) {
  const uid = user.id || user.userName;
  const children = childrenMap[user.id] || [];
  const hasChildren = children.length > 0;
  const isBranchOpen = !collapsedBranches.has(uid);
  const contentRef = useRef(null);
  const [height, setHeight] = useState(0);
  const isExpanded = expandedId === uid;

  useEffect(() => {
    if (contentRef.current) setHeight(isExpanded ? contentRef.current.scrollHeight : 0);
  }, [isExpanded]);

  const cardStyle = DEPTH_COLORS[Math.min(depth, DEPTH_COLORS.length - 1)];

  return (
    <div className={`rounded-xl border ${cardStyle} shadow-sm overflow-hidden`}>
      {/* Card header — user info */}
      <div className="flex items-center gap-3 px-4 py-3 cursor-pointer" onClick={() => setExpandedId(isExpanded ? null : uid)}>
        <UserAvatar user={user} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-semibold text-slate-900 truncate">{user.fullName || '—'}</p>
            <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_COLORS[user.status] || 'bg-slate-50 text-slate-600 border-slate-200'}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[user.status] || 'bg-slate-400'}`} />
              {user.status || '—'}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
              <span className={`h-1.5 w-1.5 rounded-full ${ROLE_DOT[user.role] || 'bg-slate-400'}`} />
              {ROLE_LABELS[user.role] || user.role}
            </span>
            {user.email && <span className="text-[11px] text-slate-400 truncate hidden sm:inline">· {user.email}</span>}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {hasChildren && (
            <span className="text-[10px] font-bold text-teal-600 bg-teal-50 rounded-full px-2 py-0.5">
              {children.length} {children.length === 1 ? 'report' : 'reports'}
            </span>
          )}
          <div className={`flex h-7 w-7 items-center justify-center rounded-lg transition-all duration-300 ${isExpanded ? 'bg-[#0D9488] text-white rotate-180' : 'bg-slate-100 text-slate-400'}`}>
            <ChevronDown className="h-3.5 w-3.5" />
          </div>
        </div>
      </div>

      {/* Expanded details */}
      <div className="overflow-hidden transition-all duration-300 ease-in-out" style={{ maxHeight: height }}>
        <div ref={contentRef}>
          <ExpandedDetails user={user} />
        </div>
      </div>

      {/* Nested children cards */}
      {hasChildren && (
        <div className="border-t border-slate-100">
          <button type="button" onClick={(e) => { e.stopPropagation(); toggleBranch(uid); }}
            className="w-full flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 transition-colors">
            <div className={`transition-transform duration-200 ${isBranchOpen ? 'rotate-0' : '-rotate-90'}`}>
              <ChevronDown className="h-3.5 w-3.5 text-[#0D9488]" />
            </div>
            {isBranchOpen ? 'Hide' : 'Show'} {children.length} direct {children.length === 1 ? 'report' : 'reports'}
          </button>

          {isBranchOpen && (
            <div className="px-3 pb-3 space-y-2">
              {children.map((child) => (
                <HierarchyCard
                  key={child.id || child.userName}
                  user={child}
                  childrenMap={childrenMap}
                  depth={depth + 1}
                  expandedId={expandedId}
                  setExpandedId={setExpandedId}
                  collapsedBranches={collapsedBranches}
                  toggleBranch={toggleBranch}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function MyTeamPage() {
  const [members, setMembers] = useState([]);
  const [hierarchyMembers, setHierarchyMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [expandedId, setExpandedId] = useState(null);
  const [viewMode, setViewMode] = useState('list');
  const [collapsedBranches, setCollapsedBranches] = useState(new Set());

  const toggleBranch = (uid) => {
    setCollapsedBranches((prev) => {
      const next = new Set(prev);
      if (next.has(uid)) next.delete(uid);
      else next.add(uid);
      return next;
    });
  };

  const fetchTeam = async () => {
    setLoading(true);
    try {
      const [directList, hierarchyList] = await Promise.all([
        employeeService.getMyTeam(),
        employeeService.getMyTeamHierarchy(),
      ]);
      setMembers(Array.isArray(directList) ? directList : []);
      setHierarchyMembers(Array.isArray(hierarchyList) ? hierarchyList : []);
    } catch (err) {
      toast.error(err.message || 'Unable to load team members.');
      setMembers([]);
      setHierarchyMembers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTeam(); }, []);

  const activeMembers = viewMode === 'hierarchy' ? hierarchyMembers : members;

  const roles = useMemo(() => {
    const set = new Set(activeMembers.map((u) => u.role).filter(Boolean));
    return ['ALL', ...Array.from(set).sort()];
  }, [activeMembers]);

  const statuses = useMemo(() => {
    const set = new Set(activeMembers.map((u) => u.status).filter(Boolean));
    return ['ALL', ...Array.from(set).sort()];
  }, [activeMembers]);

  const filtered = useMemo(() => {
    let list = activeMembers;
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
  }, [activeMembers, search, roleFilter, statusFilter]);

  const childrenMap = useMemo(() => buildTree(hierarchyMembers), [hierarchyMembers]);

  const directReportIds = useMemo(() => new Set(members.map((u) => u.id)), [members]);

  const treeRoots = useMemo(() => {
    let roots = hierarchyMembers.filter((u) => directReportIds.has(u.id));
    if (roots.length === 0) roots = hierarchyMembers.filter((u) => !hierarchyMembers.some((o) => o.id === u.managerId));
    roots.sort((a, b) => {
      const ai = ROLE_ORDER.indexOf(a.role);
      const bi = ROLE_ORDER.indexOf(b.role);
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    });
    return roots;
  }, [hierarchyMembers, directReportIds]);

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 lg:p-8 scrollbar-thin">
      <div className="mx-auto max-w-[1200px]">

        <PageHeader
          title="My Team"
          subtitle={`${activeMembers.length} member${activeMembers.length !== 1 ? 's' : ''} in your ${viewMode === 'hierarchy' ? 'hierarchy' : 'team'}`}
          actions={
            <div className="flex items-center gap-2">
              <div className="flex rounded-xl bg-white/10 border border-white/20 p-0.5">
                <button type="button" onClick={() => setViewMode('list')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${viewMode === 'list' ? 'bg-white text-[#0D9488] shadow-sm' : 'text-white/80 hover:text-white hover:bg-white/10'}`}>
                  <List className="h-3.5 w-3.5" /> Direct
                </button>
                <button type="button" onClick={() => setViewMode('hierarchy')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${viewMode === 'hierarchy' ? 'bg-white text-[#0D9488] shadow-sm' : 'text-white/80 hover:text-white hover:bg-white/10'}`}>
                  <Network className="h-3.5 w-3.5" /> Hierarchy
                </button>
              </div>
              <button type="button" onClick={fetchTeam} disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-white/25 disabled:opacity-60">
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
              </button>
            </div>
          }
        />

        {/* Search + filters */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, phone..."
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

        {/* Team list */}
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-16 text-center">
            <div className="mx-auto mb-3 h-9 w-9 rounded-full border-[3px] border-[#0D9488] border-t-transparent animate-spin" />
            <p className="text-sm font-semibold text-slate-500">Loading team...</p>
          </div>
        ) : viewMode === 'hierarchy' && !search && roleFilter === 'ALL' && statusFilter === 'ALL' ? (
          /* Tree view — only when no filters active */
          hierarchyMembers.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-16 text-center">
              <Network className="mx-auto mb-3 h-10 w-10 text-slate-200" />
              <p className="text-sm font-bold text-slate-700">No team hierarchy found</p>
              <p className="mt-1 text-xs text-slate-400">Your team hierarchy will appear here.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {treeRoots.map((user) => (
                <HierarchyCard
                  key={user.id || user.userName}
                  user={user}
                  childrenMap={childrenMap}
                  depth={0}
                  expandedId={expandedId}
                  setExpandedId={setExpandedId}
                  collapsedBranches={collapsedBranches}
                  toggleBranch={toggleBranch}
                />
              ))}
              <p className="text-center text-xs font-medium text-slate-400 pt-2">
                {hierarchyMembers.length} member{hierarchyMembers.length !== 1 ? 's' : ''} across your hierarchy
              </p>
            </div>
          )
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-16 text-center">
            <Users className="mx-auto mb-3 h-10 w-10 text-slate-200" />
            <p className="text-sm font-bold text-slate-700">No team members found</p>
            <p className="mt-1 text-xs text-slate-400">Try adjusting your search or filters.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {/* Table header */}
            <div className="hidden sm:flex items-center gap-4 px-6 py-3 bg-slate-50/80 border-b border-slate-100 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              <div className="w-9" />
              <div className="flex-1 grid grid-cols-[1.5fr_1fr_1fr] gap-4">
                <span>Name</span>
                <span>Role</span>
                <span>Status</span>
              </div>
              <div className="w-8" />
            </div>

            {/* Rows */}
            <div className="divide-y divide-slate-100">
              {filtered.map((user) => (
                <TeamRow
                  key={user.id || user.userName}
                  user={user}
                  isExpanded={expandedId === (user.id || user.userName)}
                  onToggle={() => setExpandedId(expandedId === (user.id || user.userName) ? null : (user.id || user.userName))}
                />
              ))}
            </div>

            {/* Footer */}
            <div className="border-t border-slate-100 bg-slate-50/60 px-6 py-3 text-xs font-medium text-slate-400">
              Showing {filtered.length} of {activeMembers.length} member{activeMembers.length !== 1 ? 's' : ''}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
