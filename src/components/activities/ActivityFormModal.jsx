import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { activityService } from '../../services/activityService';
import { outletService } from '../../services/outletService';
import ActivityModal from './ActivityModal';
import {
  activityTypes, addDays, displayTypes, getTodayInIndia, inputClass, labelClass,
  primaryButton, secondaryButton, venueTypes,
} from './activityConstants';

/** A plan waits for a manager's approval before it can be started. */
export default function ActivityFormModal({ onClose, onSaved }) {
  const today = getTodayInIndia();
  // One id per form, so pressing the button again never creates a second activity
  const [clientActivityId] = useState(() => crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`);
  const [form, setForm] = useState({
    type: 'SHELF_ARRANGEMENT', venueType: 'OUTLET', outletId: '', venueName: '', venueAddress: '',
    plannedDate: today, displayType: '', promotionName: '', description: '',
  });
  const [outlets, setOutlets] = useState([]);
  const [outletsLoading, setOutletsLoading] = useState(true);
  const [outletSearch, setOutletSearch] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    outletService.getVisibleOutlets()
      .then((list) => {
        if (!Array.isArray(list)) throw new Error('Backend returned an unexpected outlet list.');
        if (active) setOutlets(list.filter((outlet) => outlet.id && outlet.status === 'ACTIVE'));
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Unable to load outlets.');
      })
      .finally(() => {
        if (active) setOutletsLoading(false);
      });
    return () => { active = false; };
  }, []);

  const outletOptions = useMemo(() => {
    const query = outletSearch.trim().toLowerCase();
    return outlets.filter((outlet) => outlet.id === form.outletId || !query
      || [outlet.name, outlet.outletCode, outlet.city].some((value) => value?.toLowerCase().includes(query)));
  }, [outlets, outletSearch, form.outletId]);

  const setField = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  const atOutlet = form.venueType === 'OUTLET';
  const isDisplay = form.type === 'PRODUCT_DISPLAY_SETUP';
  const needsName = form.type === 'PROMOTIONAL_SETUP' || form.type === 'FESTIVAL_CAMPAIGN';

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;
    setError('');
    setSaving(true);

    const payload = {
      clientActivityId,
      type: form.type,
      venueType: form.venueType,
      // The backend looks the outlet up by its id, although the field is named outletCode
      outletCode: atOutlet ? form.outletId : null,
      venueName: atOutlet ? null : form.venueName.trim(),
      venueAddress: atOutlet ? null : form.venueAddress.trim() || null,
      displayType: isDisplay ? form.displayType : null,
      // There is no separate campaign field in the backend, so a campaign name is saved here too
      promotionName: needsName ? form.promotionName.trim() : null,
      description: form.description.trim() || null,
      plannedDate: form.plannedDate,
    };

    try {
      const saved = await activityService.planActivity(payload);
      toast.success('Plan sent to your manager for approval.');
      onSaved(saved);
    } catch (submitError) {
      setError(submitError.message || 'Unable to save the activity.');
      setSaving(false);
    }
  };

  return (
    <ActivityModal title="Plan activity" subtitle="You can start it after your manager approves the plan."
      onClose={onClose} busy={saving}>
      <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 space-y-4 overflow-y-auto p-5 scrollbar-thin">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>Activity type *
              <select value={form.type} onChange={setField('type')} className={inputClass}>
                {Object.entries(activityTypes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label className={labelClass}>Date *
              <input type="date" required min={today} max={addDays(today, 60)} value={form.plannedDate}
                onChange={setField('plannedDate')} className={inputClass} />
            </label>
            <label className={labelClass}>Place type *
              <select value={form.venueType} onChange={setField('venueType')} className={inputClass}>
                {Object.entries(venueTypes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            {isDisplay && (
              <label className={labelClass}>Display type *
                <select required value={form.displayType} onChange={setField('displayType')} className={inputClass}>
                  <option value="">Select display type</option>
                  {Object.entries(displayTypes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
            )}
            {needsName && (
              <label className={labelClass}>{form.type === 'FESTIVAL_CAMPAIGN' ? 'Campaign name *' : 'Promotion name *'}
                <input required pattern=".*\S.*" maxLength={150} value={form.promotionName}
                  onChange={setField('promotionName')} className={inputClass} />
              </label>
            )}
          </div>

          {atOutlet ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>Search outlet
                <input type="search" value={outletSearch} onChange={(event) => setOutletSearch(event.target.value)}
                  placeholder="Name, code or city" className={inputClass} />
              </label>
              <label className={labelClass}>Outlet *
                <select required value={form.outletId} onChange={setField('outletId')} className={inputClass}>
                  <option value="">{outletsLoading ? 'Loading outlets...' : `Select outlet (${outletOptions.length})`}</option>
                  {outletOptions.map((outlet) => (
                    <option key={outlet.id} value={outlet.id}>
                      {[outlet.name, outlet.outletCode, outlet.city].filter(Boolean).join(' · ')}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>Place name *
                <input required pattern=".*\S.*" maxLength={150} value={form.venueName} onChange={setField('venueName')}
                  placeholder="e.g. Phoenix Mall" className={inputClass} />
              </label>
              <label className={labelClass}>Place address
                <input maxLength={300} value={form.venueAddress} onChange={setField('venueAddress')} className={inputClass} />
              </label>
            </div>
          )}

          <label className={labelClass}>Details
            <textarea rows={3} maxLength={1000} value={form.description} onChange={setField('description')}
              placeholder="What will be done?" className={`${inputClass} resize-y`} />
          </label>
        </div>
        <div className="border-t border-slate-100 px-5 py-4">
          {error && <p role="alert" className="mb-3 text-sm font-semibold text-rose-600">{error}</p>}
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} disabled={saving} className={secondaryButton}>Close</button>
            <button type="submit" disabled={saving} className={primaryButton}>
              {saving ? 'Sending...' : 'Send for approval'}
            </button>
          </div>
        </div>
      </form>
    </ActivityModal>
  );
}
