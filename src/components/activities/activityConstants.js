export const activityTypes = {
  SHELF_ARRANGEMENT: 'Shelf arrangement',
  PRODUCT_DISPLAY_SETUP: 'Product display',
  PROMOTIONAL_SETUP: 'Promotional setup',
  FESTIVAL_CAMPAIGN: 'Festival campaign',
};

export const venueTypes = {
  OUTLET: 'Outlet',
  MALL: 'Mall',
  PARK: 'Park',
  TRADE_FAIR: 'Trade fair',
  MARKET: 'Market',
  EVENT: 'Event',
  OTHER: 'Other',
};

export const displayTypes = {
  SHELF: 'Shelf',
  END_CAP: 'End cap',
  GONDOLA: 'Gondola',
  FLOOR_STACK: 'Floor stack',
  COUNTER_TOP: 'Counter top',
  WALL_DISPLAY: 'Wall display',
  DANGLER: 'Dangler',
  OTHER: 'Other',
};

export const statuses = {
  PENDING_APPROVAL: { label: 'Waiting for approval', className: 'bg-orange-50 text-orange-700' },
  PLANNED: { label: 'Approved', className: 'bg-sky-50 text-sky-700' },
  IN_PROGRESS: { label: 'In progress', className: 'bg-amber-50 text-amber-700' },
  SUBMITTED: { label: 'Waiting for review', className: 'bg-violet-50 text-violet-700' },
  VERIFIED: { label: 'Verified', className: 'bg-emerald-50 text-emerald-700' },
  REJECTED: { label: 'Rejected', className: 'bg-rose-50 text-rose-700' },
  CANCELLED: { label: 'Cancelled', className: 'bg-slate-100 text-slate-600' },
  MISSED: { label: 'Missed', className: 'bg-slate-100 text-slate-600' },
};

/** A plan the manager sent back: the backend marks it REJECTED too, but the work was never done. */
export const isSentBackPlan = (activity) => (
  activity.status === 'REJECTED' && Boolean(activity.planned) && !activity.performedAt
);

export const getStatus = (activity) => (isSentBackPlan(activity)
  ? { ...statuses.REJECTED, label: 'Plan sent back' }
  : statuses[activity.status] || { label: activity.status, className: 'bg-slate-100 text-slate-600' });

export const MAX_PHOTOS = 10;
export const inputClass = 'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20';
export const labelClass = 'block text-xs font-bold text-slate-700';
export const primaryButton = 'inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-4 py-2 text-sm font-bold text-white hover:bg-[#0F766E] disabled:opacity-60';
export const secondaryButton = 'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60';
export const dangerButton = 'inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-60';

export const getTodayInIndia = () => new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
}).format(new Date());

export const addDays = (day, count) => {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
};

export const formatDay = (day) => (day
  ? new Date(`${day}T00:00:00Z`).toLocaleDateString('en-IN', {
    timeZone: 'UTC', day: '2-digit', month: 'short', year: 'numeric',
  })
  : '—');

export const formatDateTime = (value) => (value
  ? new Date(value).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })
  : '—');
