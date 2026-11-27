import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, ClipboardList, RefreshCw } from 'lucide-react';
import { visitService } from '../../services/visitService';

const getTodayInIndia = () => new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(new Date()).split('/').reverse().join('-');

const getInitialDateRange = () => {
  const toDate = getTodayInIndia();
  const from = new Date(`${toDate}T00:00:00Z`);
  from.setUTCDate(from.getUTCDate() - 6);
  return { fromDate: from.toISOString().slice(0, 10), toDate };
};

const formatDuration = (minutes) => {
  if (minutes == null) return '—';
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return hours > 0 ? `${hours}h ${remainingMinutes}m` : `${remainingMinutes}m`;
};

const formatLabel = (value) => value
  ? value.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
  : '—';

const formatVisitDate = (date) => {
  if (!date) return '—';
  const [year, month, day] = date.split('-').map(Number);
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(Date.UTC(year, month - 1, day, 12)));
};

export default function VisitorAttendancePage() {
  const [filters, setFilters] = useState(getInitialDateRange);
  const [appliedFilters, setAppliedFilters] = useState(getInitialDateRange);
  const [status, setStatus] = useState('');
  const [appliedStatus, setAppliedStatus] = useState('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(25);
  const [attendance, setAttendance] = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAttendance = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await visitService.getVisitorAttendance({
        ...appliedFilters,
        status: appliedStatus,
        page,
        size,
      });
      if (!result || !Array.isArray(result.items)) {
        throw new Error('The attendance API returned an unexpected response.');
      }
      setAttendance(result.items);
      setTotalElements(result.totalElements || 0);
      setTotalPages(result.totalPages || 0);
    } catch (requestError) {
      setAttendance([]);
      setTotalElements(0);
      setTotalPages(0);
      setError(requestError.message || 'Unable to load visitor attendance.');
    } finally {
      setLoading(false);
    }
  }, [appliedFilters, appliedStatus, page, size]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadAttendance();
  }, [loadAttendance]);

  const applyFilters = (event) => {
    event.preventDefault();
    if (filters.toDate < filters.fromDate) {
      setError('To date must be the same as or later than from date.');
      return;
    }
    setPage(0);
    setAppliedFilters({ ...filters });
    setAppliedStatus(status);
  };

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-8">
      <div className="mx-auto max-w-[1500px]">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-xs font-semibold text-slate-400">Admin dashboard</p>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Visitor Attendance</h1>
            <p className="mt-1 text-sm font-medium text-slate-500">
              Visit photos, duration, outcome, and remarks for your field team.
            </p>
          </div>
          <button
            type="button"
            onClick={loadAttendance}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60 sm:self-auto"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        <form onSubmit={applyFilters} className="mb-5 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
          <label className="block text-xs font-bold text-slate-700">
            <span className="mb-1.5 flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4 text-[#0D9488]" /> From date
            </span>
            <input
              type="date"
              required
              value={filters.fromDate}
              onChange={(event) => setFilters((current) => ({ ...current, fromDate: event.target.value }))}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
            />
          </label>
          <label className="block text-xs font-bold text-slate-700">
            <span className="mb-1.5 flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4 text-[#0D9488]" /> To date
            </span>
            <input
              type="date"
              required
              value={filters.toDate}
              onChange={(event) => setFilters((current) => ({ ...current, toDate: event.target.value }))}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
            />
          </label>
          <label className="block text-xs font-bold text-slate-700">
            Visit status
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
            >
              <option value="">All attendance</option>
              <option value="IN_PROGRESS">In progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </label>
          <button
            type="submit"
            className="rounded-lg bg-[#0D9488] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0F766E]"
          >
            Apply filters
          </button>
        </form>

        {error && (
          <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-[#0D9488]" />
              <p className="text-sm font-bold text-slate-800">
                {loading ? 'Loading attendance...' : `${totalElements.toLocaleString()} attendance record(s)`}
              </p>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              Rows per page
              <select
                value={size}
                onChange={(event) => {
                  setPage(0);
                  setSize(Number(event.target.value));
                }}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold text-slate-700"
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </label>
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm font-semibold text-slate-500">Loading visitor records...</div>
          ) : attendance.length === 0 ? (
            <div className="p-12 text-center">
              <ClipboardList className="mx-auto mb-2 h-8 w-8 text-slate-300" />
              <p className="text-sm font-bold text-slate-700">No attendance records found</p>
              <p className="mt-1 text-xs text-slate-500">Try another date range or status.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Date / Visit</th>
                    <th className="px-4 py-3">Visitor</th>
                    <th className="px-4 py-3">Manager</th>
                    <th className="px-4 py-3">Outlet</th>
                    <th className="w-[35mm] px-4 py-3">Photo</th>
                    <th className="w-20 px-4 py-3">Dur.</th>
                    <th className="px-4 py-3">Outcome / remark</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {attendance.map((record, index) => {
                    const imageUrl = record.photo?.thumbnailUrl || record.photo?.url;
                    return (
                      <tr key={`${record.visitId}-${record.outletCode}-${index}`} className="align-top hover:bg-slate-50/70">
                        <td className="whitespace-nowrap px-4 py-3">
                          <p className="font-semibold text-slate-800">{formatVisitDate(record.visitDay)}</p>
                          <p className="mt-0.5 text-xs text-slate-400">{record.visitId || '—'}</p>
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-800">{record.visitorName || '—'}</td>
                        <td className="px-4 py-3 text-slate-600">{record.managerName || '—'}</td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-800">{record.outletName || '—'}</p>
                          <p className="mt-0.5 text-xs text-slate-400">{record.outletCode || ''}</p>
                        </td>
                        <td className="w-[35mm] px-4 py-3">
                          {imageUrl ? (
                            <a href={record.photo.url || imageUrl} target="_blank" rel="noreferrer" aria-label="Open visit photo">
                              <img src={imageUrl} alt="Visitor at outlet" loading="lazy"
                                className="h-[45mm] w-[35mm] rounded-md border border-slate-200 object-cover" />
                            </a>
                          ) : (
                            <span className="text-xs text-slate-400">No photo</span>
                          )}
                        </td>
                        <td className="w-20 whitespace-nowrap px-4 py-3 font-medium text-slate-700">
                          {formatDuration(record.durationMinutes)}
                        </td>
                        <td className="max-w-[280px] px-4 py-3">
                          <p className="font-semibold text-slate-700">{formatLabel(record.outcome)}</p>
                          <p className="mt-1 break-words text-xs leading-5 text-slate-500">{record.remarks || '—'}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">
                            {formatLabel(record.status)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 sm:px-5">
            <p className="text-xs font-medium text-slate-500">
              Page {totalPages === 0 ? 0 : page + 1} of {totalPages}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(0, current - 1))}
                disabled={page === 0 || loading}
                aria-label="Previous page"
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setPage((current) => Math.min(totalPages - 1, current + 1))}
                disabled={page + 1 >= totalPages || loading}
                aria-label="Next page"
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
