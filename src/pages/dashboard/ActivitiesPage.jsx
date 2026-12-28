import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { AlertCircle, CalendarPlus, Camera, Eye, MapPin, Play, RefreshCw, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/ui/PageHeader';
import ActivityCompleteModal from '../../components/activities/ActivityCompleteModal';
import ActivityCustomersModal from '../../components/activities/ActivityCustomersModal';
import ActivityDetailModal from '../../components/activities/ActivityDetailModal';
import ActivityFormModal from '../../components/activities/ActivityFormModal';
import {
  activityTypes, addDays, formatDay, getStatus, getTodayInIndia, inputClass, isSentBackPlan, labelClass,
  primaryButton, secondaryButton, statuses, venueTypes,
} from '../../components/activities/activityConstants';
import { activityService } from '../../services/activityService';
import { getCurrentLocation } from '../../utils/location';

const RESULT_LIMIT = 500;
const headerButton = 'inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/15 px-3 py-2 text-xs font-semibold text-white hover:bg-white/25 disabled:opacity-60';

export default function ActivitiesPage() {
  const { user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  // Promoters and sales reps do activities; everyone else approves and reviews them
  const canRecord = ['PROMOTER', 'SALES_REPRESENTATIVE'].includes(currentUser?.role);
  const today = getTodayInIndia();

  const [filters, setFilters] = useState(() => ({
    fromDate: addDays(today, -30), toDate: addDays(today, 60), status: '', type: '',
  }));
  const [search, setSearch] = useState('');
  const [activities, setActivities] = useState([]);
  const [pendingPlans, setPendingPlans] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [completing, setCompleting] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [customersOf, setCustomersOf] = useState(null);
  const [startingId, setStartingId] = useState('');
  const [openingId, setOpeningId] = useState('');

  const loadActivities = useCallback(async () => {
    setLoading(true);
    setError('');
    const [listResult, plansResult] = await Promise.allSettled([
      activityService.searchActivities(filters),
      canRecord ? [] : activityService.getPlanApprovals(),
    ]);

    const listLoaded = listResult.status === 'fulfilled' && Array.isArray(listResult.value);
    const plansLoaded = plansResult.status === 'fulfilled' && Array.isArray(plansResult.value);
    setActivities(listLoaded ? listResult.value : []);
    setPendingPlans(plansLoaded ? plansResult.value.length : 0);
    if (!listLoaded) {
      setError(listResult.reason?.message || 'Unable to load activities.');
    } else if (!plansLoaded) {
      setError(`Plans waiting for approval could not be counted: ${plansResult.reason?.message || 'unexpected response.'}`);
    }
    setLoading(false);
  }, [filters, canRecord]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadActivities();
  }, [loadActivities]);

  const visibleActivities = useMemo(() => {
    const query = search.trim().toLowerCase();
    return activities
      .filter((activity) => !query || [activity.activityNumber, activity.venueName, activity.outletCode, activity.userName]
        .some((value) => value?.toLowerCase().includes(query)))
      .sort((a, b) => (b.activityDay || '').localeCompare(a.activityDay || ''));
  }, [activities, search]);

  const handleSaved = () => {
    setFormOpen(false);
    setCompleting(null);
    setViewing(null);
    loadActivities();
  };

  const handleStart = async (activity) => {
    setStartingId(activity.id);
    try {
      const location = await getCurrentLocation();
      await activityService.startActivity(activity.id, location);
      toast.success('Activity started. Your location was saved.');
      handleSaved();
    } catch (startError) {
      toast.error(startError.message || 'Unable to start the activity.');
    } finally {
      setStartingId('');
    }
  };

  // The list has no promotion name, display type or details, so load the full activity for the form
  const openCompleteForm = async (activity) => {
    setOpeningId(activity.id);
    try {
      setCompleting(await activityService.getActivity(activity.id));
    } catch (loadError) {
      toast.error(loadError.message || 'Unable to open the activity.');
    } finally {
      setOpeningId('');
    }
  };

  const setFilter = (field) => (event) => setFilters((current) => ({ ...current, [field]: event.target.value }));

  return (
    <main className="min-h-0 flex-1 overflow-y-auto p-3 scrollbar-thin sm:p-5 lg:p-8">
      <div className="mx-auto max-w-[1400px]">
        <PageHeader
          title={canRecord ? 'My Activities' : 'Team Activities'}
          subtitle={canRecord
            ? 'Plan an activity, start it at the place after approval, then submit photos'
            : 'Approve plans and review completed work'}
          actions={(
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={loadActivities} disabled={loading} className={headerButton}>
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
              </button>
              {canRecord && (
                  <button type="button" onClick={() => setFormOpen(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-bold text-[#0D9488] hover:bg-white/90">
                    <CalendarPlus className="h-4 w-4" /> Plan activity
                  </button>
              )}
            </div>
          )}
        />

        <div className="mb-5 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
          <label className={labelClass}>From
            <input type="date" value={filters.fromDate} max={filters.toDate || undefined} onChange={setFilter('fromDate')} className={inputClass} />
          </label>
          <label className={labelClass}>To
            <input type="date" value={filters.toDate} min={filters.fromDate || undefined} onChange={setFilter('toDate')} className={inputClass} />
          </label>
          <label className={labelClass}>Status
            <select value={filters.status} onChange={setFilter('status')} className={inputClass}>
              <option value="">All statuses</option>
              {Object.entries(statuses).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className={labelClass}>Type
            <select value={filters.type} onChange={setFilter('type')} className={inputClass}>
              <option value="">All types</option>
              {Object.entries(activityTypes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className={labelClass}>Search
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)}
              placeholder={canRecord ? 'Number or place' : 'Name, number or place'} className={inputClass} />
          </label>
        </div>

        {!canRecord && pendingPlans > 0 && filters.status !== 'PENDING_APPROVAL' && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orange-200 bg-orange-50 p-4 text-sm font-semibold text-orange-800">
            {pendingPlans} {pendingPlans === 1 ? 'plan is' : 'plans are'} waiting for approval.
            <button type="button" className={secondaryButton}
              onClick={() => {
                setSearch('');
                setFilters({ fromDate: today, toDate: addDays(today, 60), status: 'PENDING_APPROVAL', type: '' });
              }}>
              Show plans
            </button>
          </div>
        )}

        {error && (
          <div role="alert" className="mb-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
          </div>
        )}
        {activities.length >= RESULT_LIMIT && (
          <p className="mb-3 text-xs font-semibold text-amber-700">Only {RESULT_LIMIT} activities are shown. Choose a shorter date range.</p>
        )}

        {visibleActivities.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm font-semibold text-slate-500">
            {loading ? 'Loading activities...' : 'No activities found for these filters.'}
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {visibleActivities.map((activity) => {
              const status = getStatus(activity);
              const isFuture = activity.activityDay > today;
              return (
                <li key={activity.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900">{activityTypes[activity.type] || activity.type}</span>
                      <span className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${status.className}`}>{status.label}</span>
                      {activity.withinRange === false && (
                        <span className="rounded-lg bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700">Far from place</span>
                      )}
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
                      <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                      <span className="truncate">{[venueTypes[activity.venueType], activity.venueName].filter(Boolean).join(' · ')}</span>
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {[formatDay(activity.activityDay), activity.activityNumber, !canRecord && activity.userName].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button type="button" onClick={() => setViewing(activity)} className={secondaryButton}>
                      <Eye className="h-4 w-4" /> {!canRecord && ['PENDING_APPROVAL', 'SUBMITTED'].includes(activity.status) ? 'Review' : 'View'}
                    </button>
                    {(activity.leadCount > 0 || (canRecord && (['IN_PROGRESS', 'SUBMITTED'].includes(activity.status)
                      || (activity.status === 'REJECTED' && !isSentBackPlan(activity))))) && (
                      <button type="button" onClick={() => setCustomersOf(activity)} className={secondaryButton}>
                        <Users className="h-4 w-4" /> Customers ({activity.leadCount || 0})
                      </button>
                    )}
                    {canRecord && activity.status === 'PLANNED' && (
                      <button type="button" onClick={() => handleStart(activity)} disabled={isFuture || Boolean(startingId)} className={primaryButton}>
                        <Play className="h-4 w-4" />
                        {startingId === activity.id ? 'Starting...' : isFuture ? `Starts ${formatDay(activity.activityDay)}` : 'Start'}
                      </button>
                    )}
                    {canRecord && (activity.status === 'IN_PROGRESS'
                      || (activity.status === 'REJECTED' && !(isSentBackPlan(activity) && activity.activityDay < today))) && (
                      <button type="button" onClick={() => openCompleteForm(activity)} disabled={Boolean(openingId)} className={primaryButton}>
                        <Camera className="h-4 w-4" /> {openingId === activity.id ? 'Opening...' : activity.status === 'REJECTED' ? 'Correct' : 'Complete'}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {formOpen && <ActivityFormModal onClose={() => setFormOpen(false)} onSaved={handleSaved} />}
      {completing && <ActivityCompleteModal activity={completing} onClose={() => setCompleting(null)} onSaved={handleSaved} />}
      {customersOf && (
        <ActivityCustomersModal row={customersOf} canRecord={canRecord}
          onClose={(changed) => {
            setCustomersOf(null);
            if (changed) loadActivities();
          }} />
      )}
      {viewing && (
        <ActivityDetailModal row={viewing} isManager={!canRecord} onClose={() => setViewing(null)} onChanged={handleSaved} />
      )}
    </main>
  );
}
