import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { activityService } from '../../services/activityService';
import { confirmAction } from '../ui/confirm';
import ActivityModal from './ActivityModal';
import ActivityProductPicker from './ActivityProductPicker';
import {
  canAddCustomers, customerOutcomes, formatDateTime, formatDay, formatMoney, getSaleCustomers, getTodayInIndia,
  inputClass, isSaleOutcome, labelClass, paymentModes, primaryButton, secondaryButton,
} from './activityConstants';

const EMPTY_FORM = {
  customerName: '', mobileNumber: '', outcome: 'INTERESTED', paymentMode: '', followUpDate: '', remarks: '', consentGiven: false,
};

// DELIVERED is set later on a saved order; PARTLY_DELIVERED is only for display
const formOutcomes = Object.entries(customerOutcomes).filter(([value]) => !['DELIVERED', 'PARTLY_DELIVERED'].includes(value));

const isValidMobile = (value) => /^(?:91|0)?[6-9]\d{9}$/.test(value.replace(/\D/g, ''));

function CustomerForm({ activityId, onSaved, onBusyChange }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // The backend takes products only for a sale or an order, and does not keep their follow-up date
  const isSale = form.outcome === 'SOLD';
  const hasProducts = isSaleOutcome(form.outcome);
  const hasFollowUp = ['INTERESTED', 'FOLLOW_UP'].includes(form.outcome);
  const total = products.reduce((sum, product) => sum + Number(product.quantity) * Number(product.price), 0);
  const setField = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;
    setError('');
    if (!isValidMobile(form.mobileNumber)) {
      setError('Enter a valid 10-digit mobile number.');
      return;
    }
    if (hasProducts && products.length === 0) {
      setError('Add at least one product.');
      return;
    }

    const customer = {
      customerName: form.customerName.trim(),
      mobileNumber: form.mobileNumber.trim(),
      consentGiven: form.consentGiven,
      outcome: form.outcome,
    };
    if (form.remarks.trim()) customer.remarks = form.remarks.trim();
    if (hasFollowUp && form.followUpDate) customer.followUpDate = form.followUpDate;
    if (isSale && form.paymentMode) customer.paymentMode = form.paymentMode;
    if (hasProducts) {
      customer.items = products.map((product) => ({
        skuCode: product.id, quantity: Number(product.quantity), unitPrice: Number(product.price),
      }));
    }

    setSaving(true);
    onBusyChange(true);
    try {
      const saved = await activityService.addCustomer(activityId, customer);
      toast.success('Customer saved.');
      setForm(EMPTY_FORM);
      setProducts([]);
      onSaved(saved);
    } catch (saveError) {
      setError(saveError.message || 'Unable to save the customer.');
    } finally {
      setSaving(false);
      onBusyChange(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-200 p-4">
      <h3 className="text-sm font-extrabold text-slate-900">Add customer</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelClass}>Customer name *
          <input required pattern=".*\S.*" maxLength={100} value={form.customerName} onChange={setField('customerName')} className={inputClass} />
        </label>
        <label className={labelClass}>Mobile number *
          <input type="tel" required maxLength={20} value={form.mobileNumber} onChange={setField('mobileNumber')} className={inputClass} />
        </label>
        <label className={labelClass}>Result *
          <select value={form.outcome} onChange={setField('outcome')} className={inputClass}>
            {formOutcomes.map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        {isSale && (
          <label className={labelClass}>Payment mode
            <select value={form.paymentMode} onChange={setField('paymentMode')} className={inputClass}>
              <option value="">Not selected</option>
              {Object.entries(paymentModes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        )}
        {hasFollowUp && (
          <label className={labelClass}>Follow-up date
            <input type="date" min={getTodayInIndia()} value={form.followUpDate} onChange={setField('followUpDate')} className={inputClass} />
          </label>
        )}
      </div>
      {hasProducts && (
        <div>
          <ActivityProductPicker products={products} onChange={setProducts} required showPrice />
          {products.length > 0 && <p className="mt-2 text-right text-sm font-bold text-slate-900">Total {formatMoney(total)}</p>}
        </div>
      )}
      <label className={labelClass}>Remarks
        <textarea rows={2} maxLength={500} value={form.remarks} onChange={setField('remarks')}
          placeholder={hasProducts ? 'For example, the delivery address' : 'For example, the product they asked about'}
          className={`${inputClass} resize-y`} />
      </label>
      <label className="flex items-start gap-2 text-xs font-semibold text-slate-700">
        <input type="checkbox" required checked={form.consentGiven} className="mt-0.5 h-4 w-4 accent-[#0D9488]"
          onChange={(event) => setForm((current) => ({ ...current, consentGiven: event.target.checked }))} />
        The customer agreed that we can save and use their number. *
      </label>
      {error && <p role="alert" className="text-sm font-semibold text-rose-600">{error}</p>}
      <div className="flex justify-end">
        <button type="submit" disabled={saving} className={primaryButton}>{saving ? 'Saving...' : 'Save customer'}</button>
      </div>
    </form>
  );
}

/** Customers met during an activity: the person doing it adds them and marks orders delivered, managers only see them. onClose(changed) */
export default function ActivityCustomersModal({ row, canRecord, onClose }) {
  const [activity, setActivity] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [missingCount, setMissingCount] = useState(0);
  const [error, setError] = useState('');
  const [changed, setChanged] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([activityService.getActivity(row.id), activityService.getCustomers(row.id)])
      .then(([full, list]) => {
        if (!Array.isArray(list)) throw new Error('Backend returned an unexpected customer list.');
        if (!active) return;
        const all = [...list, ...getSaleCustomers(full)].sort((a, b) => new Date(a.recordedAt) - new Date(b.recordedAt));
        setCustomers(all);
        setMissingCount(Math.max(0, (full.leadCount || 0) - all.length));
        setActivity(full);
      })
      .catch((loadError) => { if (active) setError(loadError.message || 'Unable to load the customers.'); });
    return () => { active = false; };
  }, [row.id]);

  const replaceCustomer = (updated) => setCustomers((current) => current.map((customer) => (
    customer.leadNumber === updated.leadNumber ? updated : customer
  )));

  // item = one product of the order; without it the whole order is marked
  const handleDelivered = async (customer, item) => {
    const what = item ? `${item.productName} for ${customer.customerName}` : `the order of ${customer.customerName}`;
    const confirmed = await confirmAction({
      title: 'Mark as delivered?',
      message: `Mark ${what} as delivered? This cannot be undone.`,
      confirmLabel: 'Mark delivered',
    });
    if (!confirmed) return;
    setBusy(true);
    try {
      if (item) {
        const saved = await activityService.markProductDelivered(row.id, customer.leadNumber, item.skuCode);
        const updated = getSaleCustomers(saved).find(({ leadNumber }) => leadNumber === customer.leadNumber);
        if (updated) replaceCustomer(updated);
      } else {
        const { outcome } = await activityService.markDelivered(row.id, customer.leadNumber);
        replaceCustomer({ ...customer, outcome, items: customer.items.map((product) => ({ ...product, outcome })) });
      }
      toast.success(item ? 'Product marked as delivered.' : 'Order marked as delivered.');
    } catch (saveError) {
      toast.error(saveError.message || 'Unable to mark as delivered.');
    } finally {
      setBusy(false);
    }
  };

  const canAdd = canRecord && activity && canAddCustomers(activity);

  return (
    <ActivityModal title="Customers" subtitle={[row.activityNumber, row.venueName].filter(Boolean).join(' · ')}
      onClose={() => onClose(changed)} busy={busy}>
      <div className="flex-1 space-y-5 overflow-y-auto p-5 text-sm scrollbar-thin">
        {error && <p role="alert" className="font-semibold text-rose-600">{error}</p>}
        {!activity && !error && <p className="text-slate-500">Loading customers...</p>}
        {canAdd && (
          <CustomerForm activityId={row.id} onBusyChange={setBusy}
            onSaved={(saved) => {
              setCustomers((current) => [...current, ...saved]);
              setChanged(true);
            }} />
        )}
        {activity && canRecord && !canAdd && (
          <p className="text-xs text-slate-500">New customers can no longer be added to this activity.</p>
        )}
        {missingCount > 0 && (
          <p role="alert" className="rounded-xl bg-amber-50 p-3 text-xs font-semibold text-amber-800">
            {activity.leadCount} customers were counted, but the saved data has details of only {activity.leadCount - missingCount}.
          </p>
        )}
        {activity && (customers.length === 0 ? <p className="text-slate-500">No customers added yet.</p> : (
          <div>
            <p className="text-xs font-semibold text-slate-500">
              {customers.length} {customers.length === 1 ? 'customer' : 'customers'}
            </p>
            <ul className="mt-2 divide-y divide-slate-100">
              {[...customers].reverse().map((customer) => {
                const outcome = customerOutcomes[customer.outcome] || { label: customer.outcome, className: 'bg-slate-100 text-slate-600' };
                return (
                  <li key={customer.leadNumber} className="py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="min-w-0 break-words font-bold text-slate-900">{customer.customerName}</span>
                      <span className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${outcome.className}`}>{outcome.label}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">{[customer.mobileNumber, formatDateTime(customer.recordedAt)].filter(Boolean).join(' · ')}</p>
                    {customer.items?.length > 0 && (
                      <>
                        <ul className="mt-1 space-y-1 text-slate-700">
                          {customer.items.map((item) => (
                            <li key={item.skuCode} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                              <span className="min-w-0 break-words">{item.productName} × {item.quantity}</span>
                              {customer.outcome === 'PARTLY_DELIVERED' && item.outcome === 'DELIVERED' && (
                                <span className="text-xs font-semibold text-emerald-700">Delivered</span>
                              )}
                              {/* Older orders (saved as leads, with an id) can only be marked as a whole */}
                              {canRecord && !customer.id && customer.items.length > 1
                                && (item.outcome || customer.outcome) === 'ORDER_PLACED' && (
                                <button type="button" disabled={busy} onClick={() => handleDelivered(customer, item)}
                                  className="text-xs font-bold text-[#0D9488] hover:underline disabled:opacity-60">
                                  Mark this delivered
                                </button>
                              )}
                            </li>
                          ))}
                        </ul>
                        <p className="mt-1 text-slate-700">
                          <strong className="text-slate-900">{formatMoney(customer.totalAmount)}</strong>
                          {customer.paymentMode && ` · ${paymentModes[customer.paymentMode] || customer.paymentMode}`}
                        </p>
                      </>
                    )}
                    {customer.followUpDate && <p className="mt-1 font-semibold text-amber-700">Follow up on {formatDay(customer.followUpDate)}</p>}
                    {canRecord && customer.outcome === 'ORDER_PLACED' && (
                      <button type="button" disabled={busy} onClick={() => handleDelivered(customer)} className={`${secondaryButton} mt-2`}>
                        {customer.items?.length > 1 ? 'Mark all delivered' : 'Mark delivered'}
                      </button>
                    )}
                    {customer.remarks && <p className="mt-1 break-words text-slate-600">{customer.remarks}</p>}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className="flex justify-end border-t border-slate-100 px-5 py-4">
        <button type="button" onClick={() => onClose(changed)} disabled={busy} className={secondaryButton}>Close</button>
      </div>
    </ActivityModal>
  );
}
