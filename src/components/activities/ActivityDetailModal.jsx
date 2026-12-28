import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { ExternalLink } from 'lucide-react';
import { activityService } from '../../services/activityService';
import ActivityModal from './ActivityModal';
import {
  activityTypes, dangerButton, displayTypes, formatDateTime, formatDay, formatMoney, getDisplayProducts, getStatus, getTodayInIndia, inputClass,
  labelClass, primaryButton, secondaryButton, venueTypes,
} from './activityConstants';

function MapLink({ latitude, longitude }) {
  if (latitude == null || longitude == null) return '—';
  return (
    <a href={`https://www.google.com/maps?q=${latitude},${longitude}`} target="_blank" rel="noreferrer"
      className="inline-flex items-center gap-1 font-semibold text-[#0D9488] hover:underline">
      Open map <ExternalLink className="h-3.5 w-3.5" />
    </a>
  );
}

const formatDistance = (activity) => {
  if (activity.distanceFromOutletMeters == null) return '—';
  const range = activity.withinRange ? 'at the place' : 'far from the place';
  return `${Math.round(activity.distanceFromOutletMeters).toLocaleString('en-IN')} m (${range})`;
};

/** row = the list entry; the full activity is loaded from the backend. */
export default function ActivityDetailModal({ row, isManager, onClose, onChanged }) {
  const [activity, setActivity] = useState(row);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    activityService.getActivity(row.id)
      .then((full) => { if (active) setActivity(full); })
      .catch((fetchError) => { if (active) setLoadError(fetchError.message || 'Unable to load the full details.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [row.id]);

  const isPending = activity.status === 'PENDING_APPROVAL';
  const canApprove = isManager && isPending && activity.activityDay >= getTodayInIndia();
  const canReview = isManager && activity.status === 'SUBMITTED';
  const canCancel = ['PLANNED', 'IN_PROGRESS'].includes(activity.status) || (isPending && !isManager);

  const run = async (action, successMessage, needsReason) => {
    if (needsReason && !remarks.trim()) {
      setError('Write the reason first.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      const saved = await action(remarks.trim());
      toast.success(successMessage);
      onChanged(saved);
    } catch (actionError) {
      setError(actionError.message || 'Unable to update the activity.');
      setBusy(false);
    }
  };

  const rows = [
    ['Promoter', activity.userName],
    ['Date', formatDay(activity.activityDay)],
    ['Place', [venueTypes[activity.venueType], activity.venueName].filter(Boolean).join(' · ')],
    ['Address', activity.venueAddress],
    ['Place location', <MapLink key="venue" latitude={activity.venueLatitude} longitude={activity.venueLongitude} />],
    ['Promoter location', <MapLink key="promoter" latitude={activity.latitude} longitude={activity.longitude} />],
    ['Distance', formatDistance(activity)],
    ['Started', formatDateTime(activity.startedAt)],
    ['Completed', formatDateTime(activity.performedAt)],
    ['Display type', displayTypes[activity.displayType]],
    [activity.type === 'FESTIVAL_CAMPAIGN' ? 'Campaign' : 'Promotion', activity.promotionName],
    ['Details', activity.description],
    ['Customers', activity.leadCount > 0 && `${activity.leadCount} (sales ${formatMoney(activity.salesAmount)}, orders ${formatMoney(activity.orderAmount)})`],
    [activity.status === 'PLANNED' ? 'Approved by' : 'Reviewed by', activity.reviewedByName],
    ['Review remarks', activity.reviewRemarks],
    ['Cancel reason', activity.cancellationReason],
  ].filter(([, value]) => value);
  const photos = activity.photos || [];
  const products = getDisplayProducts(activity);
  const status = getStatus(activity);

  return (
    <ActivityModal title={activityTypes[activity.type] || activity.type} subtitle={activity.activityNumber} onClose={onClose} busy={busy}>
      <div className="flex-1 space-y-5 overflow-y-auto p-5 text-sm scrollbar-thin">
        <div className="flex items-center gap-3">
          <span className={`rounded-lg px-2.5 py-1 text-xs font-bold ${status.className}`}>{status.label}</span>
          {loading && <span className="text-xs text-slate-500">Loading details...</span>}
        </div>
        {loadError && <p role="alert" className="text-xs font-semibold text-rose-600">Full details could not be loaded: {loadError}</p>}

        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs font-semibold text-slate-400">{label}</dt>
              <dd className="mt-0.5 break-words text-slate-800">{value}</dd>
            </div>
          ))}
        </dl>

        {!loading && !loadError && (activity.performedAt || photos.length > 0) && (
          <div>
            <p className="text-xs font-semibold text-slate-400">Photos</p>
            {photos.length === 0 ? <p className="mt-1 text-slate-600">No photos saved for this activity.</p> : (
              <div className="mt-2 flex flex-wrap gap-2">
                {photos.map((photo, index) => (
                  <a key={photo.fileId || index} href={photo.url} target="_blank" rel="noreferrer">
                    <img src={photo.thumbnailUrl || photo.url} alt={`Activity photo ${index + 1}`}
                      className="h-24 w-24 rounded-xl border border-slate-200 object-cover" />
                  </a>
                ))}
              </div>
            )}
          </div>
        )}

        {products.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-slate-400">Products</p>
            <ul className="mt-1 divide-y divide-slate-100">
              {products.map((product) => (
                <li key={product.skuCode} className="flex justify-between gap-3 py-1.5 text-slate-800">
                  <span>{product.productName || product.skuCode}</span>
                  <span className="font-semibold">{product.quantity ?? '—'}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {(canApprove || canReview || canCancel) && (
          <label className={labelClass}>
            {canApprove ? 'Remarks (required to send back)' : canReview ? 'Remarks (required to reject)' : 'Reason (required to cancel)'}
            <textarea rows={2} maxLength={500} value={remarks} onChange={(event) => setRemarks(event.target.value)}
              className={`${inputClass} resize-y`} />
          </label>
        )}
      </div>

      <div className="border-t border-slate-100 px-5 py-4">
        {error && <p role="alert" className="mb-3 text-sm font-semibold text-rose-600">{error}</p>}
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onClose} disabled={busy} className={secondaryButton}>Close</button>
          {canCancel && (
            <button type="button" disabled={busy} className={dangerButton}
              onClick={() => run((reason) => activityService.cancelActivity(activity.id, reason), 'Activity cancelled.', true)}>
              Cancel activity
            </button>
          )}
          {canApprove && (
            <>
              <button type="button" disabled={busy} className={dangerButton}
                onClick={() => run((reason) => activityService.reviewPlan(activity.id, false, reason), 'Plan sent back.', true)}>
                Send back
              </button>
              <button type="button" disabled={busy || loading} className={primaryButton}
                onClick={() => run((reason) => activityService.reviewPlan(activity.id, true, reason || null), 'Plan approved.', false)}>
                Approve
              </button>
            </>
          )}
          {canReview && (
            <>
              <button type="button" disabled={busy} className={dangerButton}
                onClick={() => run((reason) => activityService.reviewActivity(activity.id, 'REJECTED', reason), 'Activity rejected.', true)}>
                Reject
              </button>
              <button type="button" disabled={busy || loading} className={primaryButton}
                onClick={() => run((reason) => activityService.reviewActivity(activity.id, 'VERIFIED', reason || null), 'Activity verified.', false)}>
                Verify
              </button>
            </>
          )}
        </div>
      </div>
    </ActivityModal>
  );
}
