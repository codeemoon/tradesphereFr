import { useEffect, useState } from 'react';
import {
  ChevronDown,
  MapPin,
  Package,
  PhoneCall,
  RefreshCw,
  ShoppingCart,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ComposedChart,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { dashboardService } from '../../services/dashboardService';
import PageHeader from '../../components/ui/PageHeader';

const TEAL = '#0D9488';
const NAVY = '#1E3A5F';
const ORANGE = '#E8752A';
const CHART_COLORS = ['#1E3A5F', '#E8752A', '#0D9488', '#6366F1', '#F59E0B', '#8B5CF6', '#3B82F6', '#EC4899'];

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

function KpiCard({ title, value, subtitle, icon: Icon, color }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
      <div className="absolute -right-3 -top-3 h-16 w-16 rounded-full opacity-[0.07]" style={{ background: color }} />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{title}</p>
          <p className="mt-1.5 text-xl font-extrabold text-slate-900">{value}</p>
          {subtitle && <p className="mt-0.5 text-[11px] font-medium text-slate-500">{subtitle}</p>}
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: `${color}15` }}>
          <Icon className="h-4 w-4" style={{ color }} />
        </div>
      </div>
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

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg">
      <p className="mb-1 text-xs font-bold text-slate-700">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-xs text-slate-500">
          <span className="inline-block h-2 w-2 rounded-full mr-1.5" style={{ background: p.color }} />
          {p.name}: <span className="font-bold text-slate-700">{typeof p.value === 'number' && p.name?.toLowerCase().includes('value') ? formatCurrency(p.value) : formatNum(p.value)}</span>
        </p>
      ))}
    </div>
  );
};

export default function DashboardHomePage() {
  const { user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;

  const [range, setRange] = useState('month');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    const { from, to } = getRangeDates(range);
    try {
      const data = await dashboardService.getStats(from, to);
      setStats(data);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard');
    }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, [range]);

  const stateData = stats?.stateWise || [];
  const brandData = stats?.brandWise || [];

  return (
    <main className="min-h-0 flex-1 overflow-y-auto scrollbar-thin">
      <div className="p-4 sm:p-6 lg:p-8 space-y-6">
        <PageHeader
          title="Dashboard"
          subtitle={currentUser?.fullName || currentUser?.userName}
          actions={
            <>
              <div className="relative">
                <select
                  value={range}
                  onChange={(e) => setRange(e.target.value)}
                  className="appearance-none rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 py-2 pl-3 pr-8 text-xs font-semibold text-white shadow-sm focus:outline-none"
                >
                  {RANGE_OPTIONS.map((o) => <option key={o.value} value={o.value} className="text-slate-900">{o.label}</option>)}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/60" />
              </div>
              <button onClick={loadData} disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-white/25 disabled:opacity-50">
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
              </button>
            </>
          }
        />

        {error && <p className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">{error}</p>}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
          <KpiCard title="Team" value={formatNum(stats?.activeMembers)} subtitle={`of ${formatNum(stats?.totalTeamMembers)} total`} icon={Users} color="#3B82F6" />
          <KpiCard title="Total Calls" value={formatNum(stats?.totalCalls)} icon={PhoneCall} color={NAVY} />
          <KpiCard title="Productive" value={formatNum(stats?.productiveCalls)} subtitle={`${stats?.productivityPercent ?? 0}%`} icon={TrendingUp} color={TEAL} />
          <KpiCard title="Orders" value={formatNum(stats?.totalOrders)} icon={ShoppingCart} color="#6366F1" />
          <KpiCard title="Order Value" value={formatCurrency(stats?.totalOrderValue)} icon={Package} color={ORANGE} />
          <KpiCard title="Outlets Covered" value={formatNum(stats?.outletsPunched)} subtitle={`${stats?.outletPunchedPercent ?? 0}% of ${formatNum(stats?.totalOutlets)}`} icon={MapPin} color="#8B5CF6" />
        </div>

        {/* Row 1: TC & PC by State (Line) + Order Qty by State (Bar) */}
        <div className="grid gap-6 lg:grid-cols-2">
          <ChartCard title="TC & PC — State Wise">
            {stateData.length === 0 ? (
              <p className="flex h-56 items-center justify-center text-xs text-slate-400">No data</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={stateData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="state" tick={{ fontSize: 9, fill: '#64748B' }} interval={0} angle={-20} textAnchor="end" height={50} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <Tooltip content={<ChartTooltip />} />
                  <Legend iconType="circle" iconSize={8} formatter={(v) => <span className="text-[11px] text-slate-600">{v}</span>} />
                  <Line type="monotone" dataKey="totalCalls" name="TC" stroke={NAVY} strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="productiveCalls" name="PC" stroke={ORANGE} strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </ChartCard>

          <ChartCard title="Order Qty — State Wise">
            {stateData.length === 0 ? (
              <p className="flex h-56 items-center justify-center text-xs text-slate-400">No data</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={stateData} barSize={28}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="state" tick={{ fontSize: 9, fill: '#64748B' }} interval={0} angle={-20} textAnchor="end" height={50} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <Tooltip content={<ChartTooltip />} />
                  <Legend iconType="circle" iconSize={8} formatter={(v) => <span className="text-[11px] text-slate-600">{v}</span>} />
                  <Bar dataKey="orderQty" name="Order Qty" fill={NAVY} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="orderCount" name="Orders" fill={ORANGE} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </div>

        {/* Row 2: Outlet Punched by State (Bar) + Productivity % by State (Bar) */}
        <div className="grid gap-6 lg:grid-cols-2">
          <ChartCard title="Outlets Covered — State Wise">
            {stateData.length === 0 ? (
              <p className="flex h-56 items-center justify-center text-xs text-slate-400">No data</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={stateData} barSize={32}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="state" tick={{ fontSize: 9, fill: '#64748B' }} interval={0} angle={-20} textAnchor="end" height={50} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="outletsPunched" name="Covered" fill={NAVY} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>

          <ChartCard title="Productivity % — State Wise">
            {stateData.length === 0 ? (
              <p className="flex h-56 items-center justify-center text-xs text-slate-400">No data</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={stateData} barSize={32}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="state" tick={{ fontSize: 9, fill: '#64748B' }} interval={0} angle={-20} textAnchor="end" height={50} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="productivityPercent" name="Productivity %" fill={TEAL} radius={[4, 4, 0, 0]} label={{ position: 'top', fontSize: 10, fill: '#0D9488', formatter: (v) => `${v}%` }} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </div>

        {/* Row 3: Brand Wise Sales (Bar + Line combo) + Outlet Punched % (Horizontal) */}
        <div className="grid gap-6 lg:grid-cols-2">
          <ChartCard title="Brand Wise Sales">
            {brandData.length === 0 ? (
              <p className="flex h-56 items-center justify-center text-xs text-slate-400">No data</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <ComposedChart data={brandData} barSize={36}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="brand" tick={{ fontSize: 9, fill: '#64748B' }} interval={0} angle={-15} textAnchor="end" height={60} />
                  <YAxis yAxisId="qty" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <YAxis yAxisId="val" orientation="right" tick={{ fontSize: 10, fill: '#94A3B8' }} tickFormatter={formatCurrency} />
                  <Tooltip content={<ChartTooltip />} />
                  <Legend iconType="circle" iconSize={8} formatter={(v) => <span className="text-[11px] text-slate-600">{v}</span>} />
                  <Bar yAxisId="qty" dataKey="orderQty" name="Qty" fill={NAVY} radius={[4, 4, 0, 0]} />
                  <Line yAxisId="val" type="monotone" dataKey="orderValue" name="Value" stroke={ORANGE} strokeWidth={2} dot={{ r: 3 }} />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </ChartCard>

          <ChartCard title="Outlet Coverage % — State Wise">
            {stateData.length === 0 ? (
              <p className="flex h-56 items-center justify-center text-xs text-slate-400">No data</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={stateData} layout="vertical" barSize={18}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10, fill: '#94A3B8' }} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                  <YAxis type="category" dataKey="state" tick={{ fontSize: 10, fill: '#64748B' }} width={90} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="outletPunchedPercent" name="Coverage %" fill={NAVY} radius={[0, 4, 4, 0]}
                    label={{ position: 'right', fontSize: 10, fill: '#1E3A5F', formatter: (v) => `${v}%` }} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </div>

        {/* Row 4: State-wise data table */}
        {stateData.length > 0 && (
          <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-3">
              <h3 className="text-sm font-bold text-slate-700">State Wise Summary</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-xs">
                <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5">State</th>
                    <th className="px-4 py-2.5 text-right">TC</th>
                    <th className="px-4 py-2.5 text-right">PC</th>
                    <th className="px-4 py-2.5 text-right">Productivity</th>
                    <th className="px-4 py-2.5 text-right">Orders</th>
                    <th className="px-4 py-2.5 text-right">Order Qty</th>
                    <th className="px-4 py-2.5 text-right">Order Value</th>
                    <th className="px-4 py-2.5 text-right">Outlets Covered</th>
                    <th className="px-4 py-2.5 text-right">Coverage %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stateData.map((s) => (
                    <tr key={s.state} className="hover:bg-slate-50/50">
                      <td className="px-4 py-2.5 font-semibold text-slate-800">{s.state}</td>
                      <td className="px-4 py-2.5 text-right text-slate-700">{formatNum(s.totalCalls)}</td>
                      <td className="px-4 py-2.5 text-right text-slate-700">{formatNum(s.productiveCalls)}</td>
                      <td className="px-4 py-2.5 text-right font-bold text-teal-700">{s.productivityPercent}%</td>
                      <td className="px-4 py-2.5 text-right text-slate-700">{formatNum(s.orderCount)}</td>
                      <td className="px-4 py-2.5 text-right text-slate-700">{formatNum(s.orderQty)}</td>
                      <td className="px-4 py-2.5 text-right text-slate-700">{formatCurrency(s.orderValue)}</td>
                      <td className="px-4 py-2.5 text-right text-slate-700">{formatNum(s.outletsPunched)} / {formatNum(s.totalOutlets)}</td>
                      <td className="px-4 py-2.5 text-right font-bold text-indigo-700">{s.outletPunchedPercent}%</td>
                    </tr>
                  ))}
                  {/* Grand total row */}
                  <tr className="bg-slate-50 font-bold">
                    <td className="px-4 py-2.5 text-slate-900">Grand Total</td>
                    <td className="px-4 py-2.5 text-right text-slate-900">{formatNum(stats?.totalCalls)}</td>
                    <td className="px-4 py-2.5 text-right text-slate-900">{formatNum(stats?.productiveCalls)}</td>
                    <td className="px-4 py-2.5 text-right text-teal-800">{stats?.productivityPercent}%</td>
                    <td className="px-4 py-2.5 text-right text-slate-900">{formatNum(stats?.totalOrders)}</td>
                    <td className="px-4 py-2.5 text-right text-slate-900">{formatNum(stateData.reduce((s, r) => s + (r.orderQty || 0), 0))}</td>
                    <td className="px-4 py-2.5 text-right text-slate-900">{formatCurrency(stats?.totalOrderValue)}</td>
                    <td className="px-4 py-2.5 text-right text-slate-900">{formatNum(stats?.outletsPunched)} / {formatNum(stats?.totalOutlets)}</td>
                    <td className="px-4 py-2.5 text-right text-indigo-800">{stats?.outletPunchedPercent}%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Brand wise table */}
        {brandData.length > 0 && (
          <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-3">
              <h3 className="text-sm font-bold text-slate-700">Brand Wise Summary</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5">Brand</th>
                    <th className="px-4 py-2.5 text-right">Order Qty</th>
                    <th className="px-4 py-2.5 text-right">Order Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {brandData.map((b) => (
                    <tr key={b.brand} className="hover:bg-slate-50/50">
                      <td className="px-4 py-2.5 font-semibold text-slate-800">{b.brand}</td>
                      <td className="px-4 py-2.5 text-right text-slate-700">{formatNum(b.orderQty)}</td>
                      <td className="px-4 py-2.5 text-right text-slate-700">{formatCurrency(b.orderValue)}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50 font-bold">
                    <td className="px-4 py-2.5 text-slate-900">Total</td>
                    <td className="px-4 py-2.5 text-right text-slate-900">{formatNum(brandData.reduce((s, b) => s + (b.orderQty || 0), 0))}</td>
                    <td className="px-4 py-2.5 text-right text-slate-900">{formatCurrency(brandData.reduce((s, b) => s + Number(b.orderValue || 0), 0))}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {loading && (
          <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-lg">
            <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            Loading...
          </div>
        )}
      </div>
    </main>
  );
}
