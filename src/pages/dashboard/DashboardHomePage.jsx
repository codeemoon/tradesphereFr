import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  Clock,
  IndianRupee,
  MapPin,
  Package,
  RefreshCw,
  ShoppingCart,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { dashboardService } from '../../services/dashboardService';

const TEAL = '#0D9488';
const CHART_COLORS = ['#0D9488', '#6366F1', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#10B981', '#3B82F6', '#F97316', '#06B6D4'];

const ORDER_STATUS_COLORS = {
  DRAFT: '#94A3B8', PLACED: '#3B82F6', SUBMITTED: '#6366F1', PENDING_APPROVAL: '#F59E0B',
  APPROVED: '#10B981', PARTIALLY_FULFILLED: '#8B5CF6', DELIVERED: '#0D9488',
  CANCELLED: '#EF4444', RETURNED: '#F97316', REJECTED: '#DC2626',
};

const VISIT_STATUS_COLORS = {
  PLANNED: '#6366F1', CHECK_IN: '#3B82F6', IN_PROGRESS: '#F59E0B',
  COMPLETED: '#0D9488', MISSED: '#EF4444', CANCELLED: '#94A3B8',
};

const OUTLET_STATUS_COLORS = {
  ACTIVE: '#0D9488', INACTIVE: '#94A3B8', BLOCKED: '#EF4444', PENDING_APPROVAL: '#F59E0B',
};

const VISIT_OUTCOME_COLORS = {
  ORDER_TAKEN: '#0D9488', NO_ORDER: '#94A3B8', OUTLET_CLOSED: '#EF4444',
  OWNER_NOT_AVAILABLE: '#F59E0B', FOLLOW_UP_REQUIRED: '#6366F1', OTHER: '#8B5CF6',
};

const formatLabel = (v) => v ? v.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : '';
const formatCurrency = (v) => {
  if (!v && v !== 0) return '₹0';
  const n = Number(v);
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n.toLocaleString('en-IN')}`;
};
const formatNum = (v) => (v ?? 0).toLocaleString('en-IN');

const RANGE_OPTIONS = [
  { label: 'Today', value: 'today' },
  { label: 'Last 7 Days', value: '7d' },
  { label: 'Last 30 Days', value: '30d' },
  { label: 'This Month', value: 'month' },
];

function getRangeDates(range) {
  const now = new Date();
  const to = dashboardService.today();
  if (range === 'today') return { from: to, to };
  if (range === '7d') return { from: dashboardService.daysAgo(6), to };
  if (range === '30d') return { from: dashboardService.daysAgo(29), to };
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  return { from: monthStart.toISOString().split('T')[0], to };
}

function KpiCard({ title, value, subtitle, icon: Icon, color, trend }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="absolute -right-3 -top-3 h-20 w-20 rounded-full opacity-[0.07]" style={{ background: color }} />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{value}</p>
          {subtitle && <p className="mt-1 text-xs font-medium text-slate-500">{subtitle}</p>}
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ background: `${color}15` }}>
          <Icon className="h-5 w-5" style={{ color }} />
        </div>
      </div>
      {trend !== undefined && (
        <div className={`mt-3 flex items-center gap-1 text-xs font-bold ${trend >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
          {trend >= 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
          {Math.abs(trend)}% from previous period
        </div>
      )}
    </div>
  );
}

function ChartCard({ title, children, className = '' }) {
  return (
    <div className={`rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm ${className}`}>
      <h3 className="mb-4 text-sm font-bold text-slate-700">{title}</h3>
      {children}
    </div>
  );
}

function MiniTable({ title, columns, rows, emptyMsg = 'No data available' }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-3">
        <h3 className="text-sm font-bold text-slate-700">{title}</h3>
      </div>
      <div className="max-h-72 overflow-y-auto">
        {rows.length === 0 ? (
          <p className="p-5 text-center text-xs text-slate-400">{emptyMsg}</p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <tr>{columns.map((c) => <th key={c.key} className="px-5 py-2.5">{c.label}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row, i) => (
                <tr key={i} className="hover:bg-slate-50/50">
                  {columns.map((c) => <td key={c.key} className="px-5 py-2.5 text-slate-700 font-medium">{c.render ? c.render(row) : row[c.key]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status, colorMap }) {
  const bg = colorMap[status] || '#94A3B8';
  return (
    <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold text-white" style={{ background: bg }}>
      {formatLabel(status)}
    </span>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg">
      <p className="mb-1 text-xs font-bold text-slate-700">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-xs text-slate-500">
          <span className="inline-block h-2 w-2 rounded-full mr-1.5" style={{ background: p.color }} />
          {p.name}: <span className="font-bold text-slate-700">{typeof p.value === 'number' && p.name?.includes('Value') ? formatCurrency(p.value) : formatNum(p.value)}</span>
        </p>
      ))}
    </div>
  );
};

export default function DashboardHomePage() {
  const { user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const isAdmin = currentUser?.role === 'ADMIN';

  const [range, setRange] = useState('7d');
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [orderTotals, setOrderTotals] = useState(null);
  const [outlets, setOutlets] = useState([]);
  const [users, setUsers] = useState([]);
  const [visits, setVisits] = useState([]);
  const [activities, setActivities] = useState([]);

  const loadData = async () => {
    setLoading(true);
    const { from, to } = getRangeDates(range);
    try {
      const results = await Promise.allSettled([
        dashboardService.getTeamOrders(from, to),
        dashboardService.getOutlets(),
        dashboardService.getUsers(),
        dashboardService.getVisits(from, to),
        dashboardService.getActivities(from, to),
      ]);
      const [ordersRes, outletsRes, usersRes, visitsRes, activitiesRes] = results;

      if (ordersRes.status === 'fulfilled' && ordersRes.value) {
        setOrders(ordersRes.value.items || []);
        setOrderTotals(ordersRes.value.totals || null);
      }
      if (outletsRes.status === 'fulfilled') setOutlets(Array.isArray(outletsRes.value) ? outletsRes.value : []);
      if (usersRes.status === 'fulfilled') setUsers(Array.isArray(usersRes.value) ? usersRes.value : []);
      if (visitsRes.status === 'fulfilled') setVisits(Array.isArray(visitsRes.value) ? visitsRes.value : []);
      if (activitiesRes.status === 'fulfilled') setActivities(Array.isArray(activitiesRes.value) ? activitiesRes.value : []);
    } catch { /* errors handled per-call */ }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, [range]);

  // --- Computed data ---
  const activeOutlets = outlets.filter((o) => o.status === 'ACTIVE').length;
  const activeUsers = users.filter((u) => u.status === 'ACTIVE').length;
  const todayVisits = visits.filter((v) => {
    const vd = v.visitDay || '';
    return vd === dashboardService.today();
  }).length;

  const orderStatusData = useMemo(() => {
    const map = {};
    orders.forEach((o) => { map[o.status] = (map[o.status] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name: formatLabel(name), value, fill: ORDER_STATUS_COLORS[name] || '#94A3B8' }));
  }, [orders]);

  const orderTrendData = useMemo(() => {
    const map = {};
    orders.forEach((o) => {
      const d = o.orderDate ? new Date(o.orderDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : 'Unknown';
      if (!map[d]) map[d] = { date: d, count: 0, value: 0 };
      map[d].count += 1;
      map[d].value += Number(o.grandTotal || 0);
    });
    return Object.values(map).slice(-15);
  }, [orders]);

  const visitStatusData = useMemo(() => {
    const map = {};
    visits.forEach((v) => { map[v.status] = (map[v.status] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name: formatLabel(name), value, fill: VISIT_STATUS_COLORS[name] || '#94A3B8' }));
  }, [visits]);

  const visitOutcomeData = useMemo(() => {
    const map = {};
    visits.forEach((v) => {
      if (v.outcome) map[v.outcome] = (map[v.outcome] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name: formatLabel(name), value, fill: VISIT_OUTCOME_COLORS[name] || '#94A3B8' }));
  }, [visits]);

  const outletStatusData = useMemo(() => {
    const map = {};
    outlets.forEach((o) => { map[o.status] = (map[o.status] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name: formatLabel(name), value, fill: OUTLET_STATUS_COLORS[name] || '#94A3B8' }));
  }, [outlets]);

  const topSalesReps = useMemo(() => {
    const map = {};
    orders.forEach((o) => {
      const name = o.createdByName || o.createdBy || 'Unknown';
      if (!map[name]) map[name] = { name, orders: 0, value: 0 };
      map[name].orders += 1;
      map[name].value += Number(o.grandTotal || 0);
    });
    return Object.values(map).sort((a, b) => b.value - a.value).slice(0, 8);
  }, [orders]);

  const activityTypeData = useMemo(() => {
    const map = {};
    activities.forEach((a) => { map[a.type] = (map[a.type] || 0) + 1; });
    return Object.entries(map).map(([name, value], i) => ({ name: formatLabel(name), value, fill: CHART_COLORS[i % CHART_COLORS.length] }));
  }, [activities]);

  const recentOrders = useMemo(() =>
    [...orders].sort((a, b) => new Date(b.orderDate || 0) - new Date(a.orderDate || 0)).slice(0, 8),
  [orders]);

  const pendingOutlets = useMemo(() =>
    outlets.filter((o) => o.status === 'PENDING_APPROVAL').slice(0, 8),
  [outlets]);

  const usersByRole = useMemo(() => {
    const map = {};
    users.forEach((u) => { map[u.role] = (map[u.role] || 0) + 1; });
    return Object.entries(map).map(([name, value], i) => ({ name: formatLabel(name), value, fill: CHART_COLORS[i % CHART_COLORS.length] }));
  }, [users]);

  return (
    <main className="min-h-0 flex-1 overflow-y-auto scrollbar-thin">
      {/* Header */}
      <div className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-10 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">Dashboard</h1>
            <p className="text-xs text-slate-500">Welcome back, {currentUser?.fullName || currentUser?.userName}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <select
                value={range}
                onChange={(e) => setRange(e.target.value)}
                className="appearance-none rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-8 text-xs font-semibold text-slate-700 shadow-sm focus:border-teal-400 focus:outline-none focus:ring-1 focus:ring-teal-400"
              >
                {RANGE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            </div>
            <button
              onClick={loadData}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6 lg:p-8 space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
          <KpiCard title="Total Orders" value={formatNum(orderTotals?.totalOrders ?? orders.length)} icon={ShoppingCart} color="#0D9488" />
          <KpiCard title="Order Value" value={formatCurrency(orderTotals?.orderValue)} icon={IndianRupee} color="#6366F1" />
          <KpiCard title="Pending Amt" value={formatCurrency(orderTotals?.pendingAmount)} icon={Clock} color="#F59E0B" />
          <KpiCard title="Active Outlets" value={formatNum(activeOutlets)} subtitle={`of ${formatNum(outlets.length)} total`} icon={MapPin} color="#8B5CF6" />
          <KpiCard title="Active Users" value={formatNum(activeUsers)} subtitle={`of ${formatNum(users.length)} total`} icon={Users} color="#3B82F6" />
          <KpiCard title="Visits (Period)" value={formatNum(visits.length)} subtitle={`${todayVisits} today`} icon={CalendarDays} color="#EC4899" />
        </div>

        {/* Row 1: Order Trend + Order Status */}
        <div className="grid gap-6 lg:grid-cols-5">
          <ChartCard title="Order Trend" className="lg:col-span-3">
            {orderTrendData.length === 0 ? (
              <p className="flex h-56 items-center justify-center text-xs text-slate-400">No orders in this period</p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={orderTrendData}>
                  <defs>
                    <linearGradient id="gTeal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={TEAL} stopOpacity={0.3} />
                      <stop offset="100%" stopColor={TEAL} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="count" name="Orders" stroke={TEAL} fill="url(#gTeal)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </ChartCard>

          <ChartCard title="Order Status" className="lg:col-span-2">
            {orderStatusData.length === 0 ? (
              <p className="flex h-56 items-center justify-center text-xs text-slate-400">No data</p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={orderStatusData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value" nameKey="name">
                    {orderStatusData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend iconType="circle" iconSize={8} formatter={(v) => <span className="text-[11px] text-slate-600">{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </div>

        {/* Row 2: Visit Status + Visit Outcomes */}
        <div className="grid gap-6 lg:grid-cols-2">
          <ChartCard title="Visit Status">
            {visitStatusData.length === 0 ? (
              <p className="flex h-56 items-center justify-center text-xs text-slate-400">No visits in this period</p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={visitStatusData} barSize={36}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" name="Visits" radius={[6, 6, 0, 0]}>
                    {visitStatusData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>

          <ChartCard title="Visit Outcomes">
            {visitOutcomeData.length === 0 ? (
              <p className="flex h-56 items-center justify-center text-xs text-slate-400">No outcome data</p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={visitOutcomeData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value" nameKey="name">
                    {visitOutcomeData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend iconType="circle" iconSize={8} formatter={(v) => <span className="text-[11px] text-slate-600">{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </div>

        {/* Row 3: Top Sales Reps + Outlet Status */}
        <div className="grid gap-6 lg:grid-cols-5">
          <ChartCard title="Top Sales Reps (by Value)" className="lg:col-span-3">
            {topSalesReps.length === 0 ? (
              <p className="flex h-56 items-center justify-center text-xs text-slate-400">No data</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={topSalesReps} layout="vertical" barSize={20}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10, fill: '#94A3B8' }} tickFormatter={formatCurrency} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} width={100} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" name="Order Value" fill={TEAL} radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>

          <ChartCard title="Outlet Status" className="lg:col-span-2">
            {outletStatusData.length === 0 ? (
              <p className="flex h-56 items-center justify-center text-xs text-slate-400">No data</p>
            ) : (
              <div>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={outletStatusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value" nameKey="name">
                      {outletStatusData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap justify-center gap-3 mt-2">
                  {outletStatusData.map((d) => (
                    <div key={d.name} className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.fill }} />
                      <span className="text-[11px] text-slate-500">{d.name} ({d.value})</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </ChartCard>
        </div>

        {/* Row 4: Activity Type + Users by Role */}
        <div className="grid gap-6 lg:grid-cols-2">
          <ChartCard title="Activity Types">
            {activityTypeData.length === 0 ? (
              <p className="flex h-56 items-center justify-center text-xs text-slate-400">No activities in this period</p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={activityTypeData} barSize={40}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#94A3B8' }} interval={0} angle={-15} textAnchor="end" height={50} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" name="Activities" radius={[6, 6, 0, 0]}>
                    {activityTypeData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>

          <ChartCard title="Users by Role">
            {usersByRole.length === 0 ? (
              <p className="flex h-56 items-center justify-center text-xs text-slate-400">No data</p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={usersByRole} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value" nameKey="name">
                    {usersByRole.map((e, i) => <Cell key={i} fill={e.fill} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend iconType="circle" iconSize={8} formatter={(v) => <span className="text-[11px] text-slate-600">{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </div>

        {/* Row 5: Recent Orders + Pending Outlets */}
        <div className="grid gap-6 lg:grid-cols-2">
          <MiniTable
            title="Recent Orders"
            columns={[
              { key: 'orderNumber', label: 'Order #' },
              { key: 'outletName', label: 'Outlet', render: (r) => r.outletName || r.outletCode || '—' },
              { key: 'grandTotal', label: 'Amount', render: (r) => formatCurrency(r.grandTotal) },
              { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} colorMap={ORDER_STATUS_COLORS} /> },
              { key: 'createdByName', label: 'By', render: (r) => r.createdByName || '—' },
            ]}
            rows={recentOrders}
            emptyMsg="No recent orders"
          />

          <MiniTable
            title="Pending Approvals (Outlets)"
            columns={[
              { key: 'outletCode', label: 'Code' },
              { key: 'name', label: 'Name' },
              { key: 'city', label: 'City', render: (r) => r.city || '—' },
              { key: 'type', label: 'Type', render: (r) => formatLabel(r.type) },
            ]}
            rows={pendingOutlets}
            emptyMsg="No pending approvals"
          />
        </div>

        {/* Loading overlay */}
        {loading && (
          <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-lg">
            <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            Loading dashboard data...
          </div>
        )}
      </div>
    </main>
  );
}
