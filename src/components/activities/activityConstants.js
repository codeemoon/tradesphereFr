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

export const customerOutcomes = {
  INTERESTED: { label: 'Interested', className: 'bg-sky-50 text-sky-700' },
  SOLD: { label: 'Bought now', className: 'bg-emerald-50 text-emerald-700' },
  ORDER_PLACED: { label: 'Order placed', className: 'bg-violet-50 text-violet-700' },
  DELIVERED: { label: 'Delivered', className: 'bg-emerald-50 text-emerald-700' },
  // Only for display: some products of the order are delivered, the others are not
  PARTLY_DELIVERED: { label: 'Partly delivered', className: 'bg-amber-50 text-amber-700' },
  FOLLOW_UP: { label: 'Follow up later', className: 'bg-amber-50 text-amber-700' },
  NOT_INTERESTED: { label: 'Not interested', className: 'bg-slate-100 text-slate-600' },
};

export const isSaleOutcome = (outcome) => ['SOLD', 'ORDER_PLACED', 'DELIVERED'].includes(outcome);

/** activity.products holds displayed products and also sales and orders; only the sales and orders have an outcome. */
export const getDisplayProducts = (activity) => (activity.products || []).filter((product) => !product.outcome);

/** Sales and orders are saved one line per product: put the lines of each customer together again. */
export const getSaleCustomers = (activity) => {
  const customers = new Map();
  (activity.products || []).filter((line) => line.outcome).forEach((line) => {
    const customer = customers.get(line.leadNumber) || {
      leadNumber: line.leadNumber,
      customerName: line.customerName,
      mobileNumber: line.mobileNumber,
      remarks: line.remarks,
      outcome: line.outcome,
      paymentMode: line.paymentMode,
      recordedAt: line.recordedAt,
      items: [],
      totalAmount: 0,
    };
    if (customer.outcome !== line.outcome) customer.outcome = 'PARTLY_DELIVERED';
    customer.items.push(line);
    customer.totalAmount += Number(line.amount || 0);
    customers.set(line.leadNumber, customer);
  });
  return [...customers.values()];
};

export const paymentModes = {
  CASH: 'Cash', UPI: 'UPI', CARD: 'Card', CREDIT: 'Credit', BANK_TRANSFER: 'Bank transfer',
};

const CUSTOMER_WINDOW_MS = 48 * 60 * 60 * 1000;

/** Same rule as the backend: during the work, or within 48 hours of being recorded or rejected. Needs the full activity. */
export const canAddCustomers = (activity) => {
  if (activity.status === 'IN_PROGRESS') return true;
  if (!['SUBMITTED', 'REJECTED'].includes(activity.status) || isSentBackPlan(activity)) return false;
  const from = (activity.status === 'REJECTED' && activity.reviewedAt) || activity.createdAt;
  return Boolean(from) && new Date(from).getTime() + CUSTOMER_WINDOW_MS > Date.now();
};

export const formatMoney = (value) => `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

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
