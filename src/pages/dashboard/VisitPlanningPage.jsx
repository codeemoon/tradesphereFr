import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Camera,
  Check,
  ChevronDown,
  LoaderCircle,
  MapPin,
  Navigation,
  RefreshCw,
  Store,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { beatService } from '../../services/beatService';
import { getBeatOutletDetails } from '../../services/outletService';
import { visitService } from '../../services/visitService';
import PageHeader from '../../components/ui/PageHeader';

const fieldRoles = ['PROMOTER', 'SALES_REPRESENTATIVE', 'SUPERVISOR', 'SALES_OFFICER'];
const outcomesRequiringRemarks = ['NO_ORDER', 'FOLLOW_UP_REQUIRED', 'OTHER'];
const weekdays = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

const getTodayInIndia = () => new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(new Date()).split('/').reverse().join('-');

const getLastPlanDate = (today) => {
  const lastDate = new Date(`${today}T00:00:00Z`);
  lastDate.setUTCDate(lastDate.getUTCDate() + 30);
  return lastDate.toISOString().slice(0, 10);
};

const getWeekdayForDate = (date) => {
  if (!date) return '';
  return weekdays[new Date(`${date}T00:00:00Z`).getUTCDay()];
};

const isBeatScheduledOn = (beat, date) => {
  const weekday = getWeekdayForDate(date);
  return Array.isArray(beat.beatDays) && beat.beatDays.includes(weekday);
};

const getInitialPlannedDate = (storageKey) => {
  const today = getTodayInIndia();
  const storedDate = localStorage.getItem(storageKey);
  if (
    storedDate
    && /^\d{4}-\d{2}-\d{2}$/.test(storedDate)
    && storedDate >= today
    && storedDate <= getLastPlanDate(today)
    && new Date(`${storedDate}T00:00:00Z`).toISOString().slice(0, 10) === storedDate
  ) {
    return storedDate;
  }
  return today;
};

const CHECK_IN_RADIUS_METERS = 100;

const haversineDistance = (lat1, lon1, lat2, lon2) => {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6_371_000;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const formatDistance = (meters) =>
  meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`;

const getOutletAddress = (address) => (
  [
    address?.line1,
    address?.line2,
    address?.area,
    address?.city,
    address?.district,
    address?.state,
    address?.pinCode,
    address?.landmark,
  ]
    .filter(Boolean)
    .join(', ')
);

const getCurrentLocation = () => new Promise((resolve, reject) => {
  if (!navigator.geolocation) {
    reject(new Error('This browser does not support location access.'));
    return;
  }

  navigator.geolocation.getCurrentPosition(
    ({ coords }) => resolve({
      latitude: coords.latitude,
      longitude: coords.longitude,
      accuracyMeters: coords.accuracy,
    }),
    (error) => {
      const message = error.code === error.PERMISSION_DENIED
        ? 'Location permission is blocked. Allow location access in your browser and try again.'
        : error.code === error.POSITION_UNAVAILABLE
          ? 'Your current location is unavailable. Check GPS/location services and try again.'
          : 'Could not get your location in time. Move to an open area and try again.';
      reject(new Error(message));
    },
    { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 },
  );
});

export default function VisitPlanningPage() {
  const { user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const userRole = currentUser?.role;
  const currentUserName = currentUser?.userName;
  const plannedDateStorageKey = `visitPlanningDate:${currentUser?.id || currentUser?.userId || currentUserName || 'field-user'}`;
  const [beats, setBeats] = useState([]);
  const [selectedBeatId, setSelectedBeatId] = useState('');
  const [beatsLoading, setBeatsLoading] = useState(true);
  const [beatsError, setBeatsError] = useState('');
  const [outlets, setOutlets] = useState([]);
  const [outletsLoading, setOutletsLoading] = useState(false);
  const [outletsError, setOutletsError] = useState('');
  const [selectedOutletIds, setSelectedOutletIds] = useState([]);
  const [plannedDate, setPlannedDate] = useState(
    () => getInitialPlannedDate(plannedDateStorageKey),
  );
  const [visits, setVisits] = useState([]);
  const [visitsLoading, setVisitsLoading] = useState(false);
  const [visitsError, setVisitsError] = useState('');
  const [reservedOutletCodes, setReservedOutletCodes] = useState([]);
  const [reservedOutletsLoading, setReservedOutletsLoading] = useState(false);
  const [reservedOutletsError, setReservedOutletsError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [activePanel, setActivePanel] = useState('outlets');
  const [photoFiles, setPhotoFiles] = useState({});
  const [checkoutOutcomes, setCheckoutOutcomes] = useState({});
  const [checkoutRemarks, setCheckoutRemarks] = useState({});
  const [actionState, setActionState] = useState(null);
  const [actionFeedback, setActionFeedback] = useState(null);
  const today = getTodayInIndia();
  const maxPlanDate = getLastPlanDate(today);

  useEffect(() => {
    localStorage.setItem(plannedDateStorageKey, plannedDate);
  }, [plannedDate, plannedDateStorageKey]);

  const loadBeats = useCallback(async () => {
    if (!fieldRoles.includes(userRole) || !currentUserName) {
      setBeats([]);
      setBeatsError('Visit planning is available to Promoters and Sales Representatives.');
      setBeatsLoading(false);
      return;
    }

    setBeatsLoading(true);
    setBeatsError('');
    try {
      const assignedBeats = await beatService.getMyBeats();
      if (!Array.isArray(assignedBeats)) {
        throw new Error('Unexpected response while loading allocated beats.');
      }
      setBeats(assignedBeats);
      setSelectedBeatId((previousId) => (
        assignedBeats.some((beat) => beat.beatId === previousId)
          ? previousId
          : assignedBeats[0]?.beatId || ''
      ));
    } catch (requestError) {
      setBeats([]);
      setSelectedBeatId('');
      setBeatsError(requestError.message || 'Unable to load your allocated beats.');
    } finally {
      setBeatsLoading(false);
    }
  }, [currentUserName, userRole]);

  const loadVisits = useCallback(async () => {
    if (!plannedDate) return;
    setVisitsLoading(true);
    setVisitsError('');
    try {
      const result = await visitService.getVisitsForDate(plannedDate);
      if (!Array.isArray(result)) {
        throw new Error('Unexpected response while loading visits for this date.');
      }
      setVisits(result);
    } catch (requestError) {
      setVisitsError(requestError.message || 'Unable to load planned visits.');
    } finally {
      setVisitsLoading(false);
    }
  }, [plannedDate]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadBeats();
  }, [loadBeats]);

  const weekday = getWeekdayForDate(plannedDate);
  const scheduledBeats = useMemo(
    () => beats.filter((beat) => isBeatScheduledOn(beat, plannedDate)),
    [beats, plannedDate],
  );
  const selectedBeat = scheduledBeats.find((beat) => beat.beatId === selectedBeatId)
    || scheduledBeats[0];

  const loadReservedOutlets = useCallback(async () => {
    if (!selectedBeat || !plannedDate) {
      setReservedOutletCodes([]);
      setReservedOutletsError('');
      setReservedOutletsLoading(false);
      return;
    }

    setReservedOutletsLoading(true);
    setReservedOutletsError('');
    try {
      const result = await visitService.getReservedOutletCodes(selectedBeat.beatId, plannedDate);
      if (!Array.isArray(result)) {
        throw new Error('Unexpected response while checking outlets already planned for this beat.');
      }
      setReservedOutletCodes(result);
    } catch (requestError) {
      setReservedOutletCodes([]);
      setReservedOutletsError(requestError.message || 'Unable to check outlet availability.');
    } finally {
      setReservedOutletsLoading(false);
    }
  }, [plannedDate, selectedBeat]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadReservedOutlets();
  }, [loadReservedOutlets]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedOutletIds([]);
    setOutlets([]);
    setOutletsError('');
    if (!selectedBeat) {
      setOutletsLoading(false);
      return undefined;
    }

    let active = true;
    setOutletsLoading(true);
    getBeatOutletDetails(selectedBeat)
      .then((result) => {
        if (!active) return;
        setOutlets(result.outlets);
        const warnings = [];
        if (result.failedReferences.length > 0) {
          warnings.push(`Could not load details for these outlet references: ${result.failedReferences.join(', ')}`);
        }
        if (result.linkedLookupFailed) {
          warnings.push('Could not check for additional outlets linked to this beat.');
        }
        setOutletsError(warnings.join(' '));
      })
      .catch((requestError) => {
        if (active) {
          setOutlets([]);
          setOutletsError(requestError.message || 'Unable to load outlets for this beat.');
        }
      })
      .finally(() => {
        if (active) setOutletsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedBeat]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedOutletIds([]);
    loadVisits();
  }, [loadVisits]);

  const myPlannedOutletIds = useMemo(
    () => new Set(visits.flatMap((visit) => {
      const outletsInVisit = Array.isArray(visit.outletVisits) && visit.outletVisits.length > 0
        ? visit.outletVisits
        : (visit.outletCodes || []).map((outletCode) => ({
          outletCode,
          status: visit.status,
        }));
      return outletsInVisit
        .filter((outlet) => ['PLANNED', 'IN_PROGRESS', 'COMPLETED'].includes(outlet.status))
        .map((outlet) => outlet.outletCode)
        .filter(Boolean);
    })),
    [visits],
  );
  const plannedOutletIds = useMemo(
    () => new Set([...myPlannedOutletIds, ...reservedOutletCodes]),
    [myPlannedOutletIds, reservedOutletCodes],
  );
  const visitOutletRows = useMemo(
    () => visits.flatMap((visit) => {
      const outletsInVisit = Array.isArray(visit.outletVisits) && visit.outletVisits.length > 0
        ? visit.outletVisits
        : (visit.outletCodes || []).map((outletCode) => ({
          outletCode,
          beatId: visit.beatId,
          planned: visit.planned,
          status: visit.status,
        }));
      return outletsInVisit.map((outlet) => ({
        ...outlet,
        visitId: visit.visitId,
        visitDay: visit.visitDay,
        visitPlanned: visit.planned,
        visitStatus: visit.status,
      }));
    }),
    [visits],
  );

  const toggleOutlet = (outletId) => {
    if (selectedOutletIds.includes(outletId)) {
      setSelectedOutletIds(selectedOutletIds.filter((id) => id !== outletId));
      setFeedback(null);
    } else if (selectedOutletIds.length >= 20) {
      setFeedback({ type: 'warning', text: 'Select up to 20 outlets per request; each outlet creates a separate visit.' });
    } else {
      setSelectedOutletIds([...selectedOutletIds, outletId]);
      setFeedback(null);
    }
  };

  const handlePlanVisits = async (event) => {
    event.preventDefault();
    if (!selectedBeat || selectedOutletIds.length === 0) {
      setFeedback({ type: 'error', text: 'Select a beat and at least one outlet to plan visits.' });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const result = await visitService.planVisits({
        plannedDate,
        beatId: selectedBeat.beatId,
        outletCodes: selectedOutletIds,
      });
      if (
        !result
        || !Number.isInteger(result.created)
        || !Array.isArray(result.visits)
        || !Array.isArray(result.skippedOutletIds)
      ) {
        throw new Error('The visit API returned an unexpected planning response.');
      }

      if (result.created === 0 && result.skippedOutletIds.length === 0) {
        setFeedback({
          type: 'error',
          text: 'The backend did not add any outlets to the visit. Please verify the selected outlets and try again.',
        });
      } else {
        const skipped = result.skippedOutletIds.length;
        setFeedback({
          type: skipped > 0 ? 'warning' : 'success',
          text: `${result.created} visits created${skipped > 0 ? `, ${skipped} skipped (already planned)` : ''}.`,
        });
        if (result.created > 0) {
          setVisits((existingVisits) => {
            const visitsById = new Map(existingVisits.map((visit) => [visit.id, visit]));
            result.visits.forEach((visit) => visitsById.set(visit.id, visit));
            return [...visitsById.values()];
          });
          setSelectedOutletIds([]);
          setActivePanel('visits');
        }
      }
      await Promise.all([loadVisits(), loadReservedOutlets()]);
    } catch (requestError) {
      setFeedback({ type: 'error', text: requestError.message || 'Unable to plan visits.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckIn = async (outlet, rowKey) => {
    const photo = photoFiles[rowKey];
    if (!photo) {
      setActionFeedback({ key: rowKey, type: 'error', text: 'Take or select a photo with this outlet before checking in.' });
      return;
    }
    if (photo.size > 10 * 1024 * 1024) {
      setActionFeedback({ key: rowKey, type: 'error', text: 'The photo must be 10 MB or smaller.' });
      return;
    }

    setActionState({ key: rowKey, phase: 'Getting location...' });
    setActionFeedback(null);
    try {
      const location = await getCurrentLocation();

      if (outlet.latitude != null && outlet.longitude != null) {
        const dist = haversineDistance(location.latitude, location.longitude, outlet.latitude, outlet.longitude);
        if (dist > CHECK_IN_RADIUS_METERS) {
          setActionFeedback({
            key: rowKey,
            type: 'error',
            text: `You are ${formatDistance(dist)} from the outlet. Move within ${CHECK_IN_RADIUS_METERS} m to check in.`,
          });
          return;
        }
      }

      setActionState({ key: rowKey, phase: 'Uploading outlet photo...' });
      const uploadedPhoto = await visitService.uploadCheckInPhoto(photo);
      if (!uploadedPhoto?.fileId) {
        throw new Error('The image service did not return a photo file ID.');
      }

      setActionState({ key: rowKey, phase: 'Checking in...' });
      const checkInRes = await visitService.checkIn({
        visitId: outlet.visitId,
        outletCode: outlet.outletCode,
        beatId: outlet.beatId,
        photoFileId: uploadedPhoto.fileId,
        location,
      });
      setPhotoFiles((files) => {
        const nextFiles = { ...files };
        delete nextFiles[rowKey];
        return nextFiles;
      });
      await loadVisits();
      const distM = checkInRes?.checkIn?.distanceFromOutletMeters;
      const distText = distM != null ? formatDistance(distM) : null;
      setActionFeedback({
        key: rowKey,
        type: 'success',
        text: distText ? `Checked in — ${distText} from outlet.` : 'Checked in successfully.',
      });
    } catch (requestError) {
      let errMsg = requestError.message || 'Unable to check in.';
      errMsg = errMsg.replace(/(\d+(?:\.\d+)?)\s*m\b/g, (_, num) => {
        const meters = parseFloat(num);
        return meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`;
      });
      setActionFeedback({
        key: rowKey,
        type: 'error',
        text: errMsg,
      });
    } finally {
      setActionState(null);
    }
  };

  const handleCheckOut = async (outlet, rowKey) => {
    const outcome = checkoutOutcomes[rowKey] || 'ORDER_TAKEN';
    const remarks = (checkoutRemarks[rowKey] || '').trim();
    if (outcomesRequiringRemarks.includes(outcome) && !remarks) {
      setActionFeedback({ key: rowKey, type: 'error', text: 'Add remarks for the selected visit outcome.' });
      return;
    }

    setActionState({ key: rowKey, phase: 'Getting location...' });
    setActionFeedback(null);
    try {
      const location = await getCurrentLocation();
      setActionState({ key: rowKey, phase: 'Checking out...' });
      await visitService.checkOut(outlet.visitId, { location, outcome, remarks });
      await loadVisits();
      setActionFeedback({
        key: rowKey,
        type: 'success',
        text: 'Checked out successfully. The backend verified your location against the outlet.',
      });
    } catch (requestError) {
      setActionFeedback({
        key: rowKey,
        type: 'error',
        text: requestError.message || 'Unable to check out.',
      });
    } finally {
      setActionState(null);
    }
  };

  if (!fieldRoles.includes(currentUser?.role)) {
    return (
      <main className="flex-1 overflow-y-auto p-3 sm:p-5 lg:p-8">
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-medium text-amber-800">
          Visits are available to Promoters, Sales Representatives, Supervisors, and Sales Officers.
        </p>
      </main>
    );
  }

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 lg:p-8 scrollbar-thin">
      <div className="w-full">
        <PageHeader
          title="Visits"
          actions={
            <button type="button" onClick={loadBeats} disabled={beatsLoading}
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-white/25 disabled:opacity-60">
              <RefreshCw className={`h-4 w-4 ${beatsLoading ? 'animate-spin' : ''}`} /> Refresh beats
            </button>
          }
        />

        <form onSubmit={handlePlanVisits} className="space-y-3">
          <section className="grid gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:p-4 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <label className="block">
              <span className="mb-1.5 flex items-center gap-2 text-xs font-bold text-slate-700">
                <CalendarDays className="h-4 w-4 text-[#0D9488]" /> Visit date
              </span>
              <input type="date" required min={today} max={maxPlanDate} value={plannedDate}
                onChange={(event) => {
                  const nextDate = event.target.value;
                  setPlannedDate(nextDate);
                  setSelectedBeatId(
                    scheduledBeats.find((beat) => beat.beatId === selectedBeatId && isBeatScheduledOn(beat, nextDate))?.beatId
                    || beats.find((beat) => isBeatScheduledOn(beat, nextDate))?.beatId
                    || '',
                  );
                }}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100" />
            </label>

            <label className="block">
              <span className="mb-1.5 flex items-center gap-2 text-xs font-bold text-slate-700">
                <MapPin className="h-4 w-4 text-[#0D9488]" /> Allocated beat
              </span>
              <select value={selectedBeat?.beatId || ''} required disabled={beatsLoading || scheduledBeats.length === 0}
                onChange={(event) => setSelectedBeatId(event.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100 disabled:bg-slate-50">
                <option value="">
                  {beatsLoading ? 'Loading your beats...' : scheduledBeats.length === 0 ? `No beats scheduled for ${weekday}` : 'Select a beat'}
                </option>
                {scheduledBeats.map((beat) => (
                  <option key={beat.beatId} value={beat.beatId}>
                    {[beat.beatId, beat.city, beat.state].filter(Boolean).join(' · ')}
                  </option>
                ))}
              </select>
              <span className="mt-1 block text-[11px] text-slate-400">
                {weekday} schedule
              </span>
            </label>
          </section>

          {beatsError && (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
              {beatsError}
            </div>
          )}

          {feedback && (
            <div role="alert" className={`rounded-xl border p-3 text-sm font-semibold ${
              feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : feedback.type === 'warning'
                  ? 'border-amber-200 bg-amber-50 text-amber-800'
                  : 'border-rose-200 bg-rose-50 text-rose-700'
            }`}>
              {feedback.text}
            </div>
          )}

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => setActivePanel('outlets')}
              aria-expanded={activePanel === 'outlets'}
              className="flex w-full items-center justify-between gap-3 px-3 py-3 text-left transition hover:bg-slate-50 sm:px-4"
            >
              <span className="min-w-0">
                <span className="block text-sm font-bold text-slate-800">Choose outlets</span>
                <span className="mt-0.5 block truncate text-xs text-slate-500">
                  {selectedBeat
                    ? `${selectedBeat.beatId} · ${outlets.length} outlets · ${selectedOutletIds.length} selected`
                    : `Select a beat scheduled for ${weekday} above`}
                </span>
              </span>
              <ChevronDown className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-300 ${
                activePanel === 'outlets' ? 'rotate-180' : ''
              }`} />
            </button>
            <div className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
              activePanel === 'outlets' ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
            }`}>
              <div className="min-h-0 overflow-hidden">
                {selectedBeat ? (
                  <>
                    <div className="border-t border-slate-100 p-3 sm:p-4">
                      <div className="mb-3 flex flex-wrap items-center justify-end gap-2">
                        <button type="button" onClick={() => {
                          const selectableIds = outlets
                            .filter((outlet) => outlet.id
                              && !plannedOutletIds.has(outlet.id)
                              && !plannedOutletIds.has(outlet.outletCode))
                            .map((outlet) => outlet.id);
                          if (selectableIds.length > 0 && selectableIds.every((id) => selectedOutletIds.includes(id))) {
                            setSelectedOutletIds(selectedOutletIds.filter((id) => !selectableIds.includes(id)));
                            setFeedback(null);
                            return;
                          }
                          const combined = [...new Set([...selectedOutletIds, ...selectableIds])];
                          if (combined.length > 20) {
                            setFeedback({ type: 'warning', text: 'Select up to 20 outlets per request; each outlet creates a separate visit.' });
                            setSelectedOutletIds(combined.slice(0, 20));
                          } else {
                            setFeedback(null);
                            setSelectedOutletIds(combined);
                          }
                        }} disabled={outletsLoading || outlets.length === 0}
                          className="rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#0D9488] hover:bg-teal-50 disabled:text-slate-300">
                          Select all available
                        </button>
                      </div>
                    </div>
                    <div className="px-3 pb-3 sm:px-4 sm:pb-4">
                      {outletsError && (
                <div role="alert" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm font-medium text-amber-800">
                  {outletsError}
                </div>
              )}
              {reservedOutletsError && (
                <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-700">
                  <span>{reservedOutletsError} Planning is disabled until availability can be verified.</span>
                  <button type="button" onClick={loadReservedOutlets} className="font-bold underline">
                    Retry
                  </button>
                </div>
              )}
              {reservedOutletsLoading && (
                <p className="mb-3 text-xs font-medium text-slate-500">Checking which outlets are already planned for this beat...</p>
              )}

              {outletsLoading ? (
                <div className="py-10 text-center text-sm font-semibold text-slate-500">Loading...</div>
              ) : outlets.length === 0 ? (
                <div className="rounded-xl bg-slate-50 p-6 text-center">
                  <Store className="mx-auto mb-2 h-7 w-7 text-slate-300" />
                  <p className="text-sm font-bold text-slate-700">No outlets in this beat</p>
                </div>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                  {outlets.map((outlet) => {
                    const alreadyPlanned = plannedOutletIds.has(outlet.id)
                      || plannedOutletIds.has(outlet.outletCode);
                    const isSelected = selectedOutletIds.includes(outlet.id);
                    return (
                      <label key={outlet.id || outlet.outletCode}
                        className={`flex cursor-pointer gap-2.5 rounded-lg border p-3 transition ${
                          alreadyPlanned
                            ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-70'
                            : isSelected
                              ? 'border-teal-300 bg-teal-50/60 ring-1 ring-teal-200'
                              : 'border-slate-200 hover:border-teal-200 hover:bg-slate-50'
                        }`}>
                        <input type="checkbox" checked={isSelected} disabled={alreadyPlanned || !outlet.id}
                          onChange={() => toggleOutlet(outlet.id)}
                          className="mt-1 h-4 w-4 shrink-0 accent-[#0D9488]" />
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-bold text-slate-900">{outlet.name || 'Unnamed outlet'}</span>
                          {outlet.outletCode && (
                            <span className="mt-0.5 block text-[11px] font-semibold text-slate-400">
                              {outlet.outletCode}
                            </span>
                          )}
                          <span className="mt-2 block text-xs leading-5 text-slate-500">
                            {getOutletAddress(outlet.address) || 'Address not available'}
                          </span>
                          {alreadyPlanned && (
                            <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                              <Check className="h-3 w-3" />
                              {myPlannedOutletIds.has(outlet.id) || myPlannedOutletIds.has(outlet.outletCode)
                                ? 'Already planned for this date'
                                : 'Already planned for this beat and date'}
                            </span>
                          )}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
                      <div className="mt-4 flex flex-col-reverse gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs font-medium text-slate-500">
                          {selectedOutletIds.length} selected
                        </p>
                        <button type="submit" disabled={submitting || outletsLoading || reservedOutletsLoading
                          || Boolean(reservedOutletsError) || selectedOutletIds.length === 0}
                          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0F766E] disabled:cursor-not-allowed disabled:opacity-50">
                          <CalendarDays className="h-4 w-4" />
                          {submitting ? 'Planning visits...' : 'Plan selected visits'}
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="border-t border-slate-100 p-4 text-sm text-slate-500">
                    Choose a beat scheduled for {weekday} to see its outlets.
                  </p>
                )}
              </div>
            </div>
          </section>
        </form>

        <section className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActivePanel('visits')}
              aria-expanded={activePanel === 'visits'}
              className="flex min-w-0 flex-1 items-center justify-between gap-3 px-3 py-3 text-left transition hover:bg-slate-50 sm:px-4"
            >
              <span className="min-w-0">
                <span className="block text-sm font-bold text-slate-800">Planned visits</span>
                <span className="mt-0.5 block truncate text-xs text-slate-500">
                  {plannedDate} · {visitOutletRows.length} visits
                </span>
              </span>
              <ChevronDown className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-300 ${
                activePanel === 'visits' ? 'rotate-180' : ''
              }`} />
            </button>
            <button type="button" onClick={loadVisits} disabled={visitsLoading}
              aria-label="Refresh visits" className="mr-2 rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 disabled:opacity-50">
              <RefreshCw className={`h-4 w-4 ${visitsLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
          <div className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
            activePanel === 'visits' ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
          }`}>
            <div className="min-h-0 overflow-hidden">
              <div className="border-t border-slate-100 p-3 sm:p-4">
          {visitsError && (
            <div role="alert" className="mb-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-700">
              {visitsError}
            </div>
          )}
          {visitsLoading ? (
            <p className="py-5 text-center text-sm font-semibold text-slate-500">Loading...</p>
          ) : visitOutletRows.length === 0 ? (
            <p className="rounded-lg bg-slate-50 p-5 text-center text-sm text-slate-500">No visits for this date.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {visitOutletRows.map((outlet) => {
                const rowKey = `${outlet.visitId}-${outlet.outletCode}`;
                const status = outlet.status || outlet.visitStatus;
                const visitDay = outlet.visitDay || plannedDate;
                const canCheckIn = status === 'PLANNED' && visitDay <= today;
                const canCheckOut = status === 'IN_PROGRESS';
                const isBusy = actionState?.key === rowKey;
                const outcome = checkoutOutcomes[rowKey] || 'ORDER_TAKEN';
                const needsRemarks = outcomesRequiringRemarks.includes(outcome);

                return (
                  <div key={rowKey} className="flex flex-col gap-1 py-3">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm font-bold text-slate-800">
                          {outlet.outletName || `Outlet ${outlet.outletCode}`}
                        </p>
                        <p className="text-xs text-slate-500">
                          {outlet.beatId ? `Beat ${outlet.beatId} · ` : ''}
                          Visit {outlet.visitId} · {outlet.visitPlanned ? 'Planned' : 'Unplanned'} · {visitDay}
                        </p>
                        {getOutletAddress(outlet.address) && (
                          <p className="text-xs text-slate-500">{getOutletAddress(outlet.address)}</p>
                        )}
                        {outlet.phoneNumber && (
                          <p className="text-xs text-slate-500">Phone: {outlet.phoneNumber}</p>
                        )}
                      </div>
                      <span className="self-start rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600 sm:self-auto">
                        {status || 'STATUS N/A'}
                      </span>
                    </div>

                    {canCheckIn && (
                      <div className="mt-2 flex flex-col gap-2 rounded-lg border border-teal-100 bg-teal-50/50 p-2.5 sm:flex-row sm:items-end">
                        <label className="min-w-0 flex-1 text-xs font-semibold text-slate-700">
                          <span className="mb-1.5 flex items-center gap-1.5">
                            <Camera className="h-4 w-4 text-[#0D9488]" /> Required photo of you at the outlet
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/heic"
                            capture="user"
                            disabled={Boolean(actionState)}
                            onChange={(event) => {
                              const file = event.target.files?.[0];
                              if (file) {
                                setPhotoFiles((files) => ({ ...files, [rowKey]: file }));
                                setActionFeedback(null);
                              }
                            }}
                            className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-white file:px-3 file:py-2 file:text-xs file:font-bold file:text-teal-700"
                          />
                          {photoFiles[rowKey]?.name && (
                            <span className="mt-1 block text-[11px] text-slate-500">
                              {photoFiles[rowKey].name}
                            </span>
                          )}
                        </label>
                        <button
                          type="button"
                          onClick={() => handleCheckIn(outlet, rowKey)}
                          disabled={Boolean(actionState)}
                          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0F766E] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isBusy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Navigation className="h-4 w-4" />}
                          {isBusy ? actionState.phase : 'Get location & check in'}
                        </button>
                      </div>
                    )}

                    {canCheckOut && (
                      <div className="mt-2 grid gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                        <label className="text-xs font-semibold text-slate-700">
                          Visit outcome
                          <select
                            value={outcome}
                            disabled={Boolean(actionState)}
                            onChange={(event) => setCheckoutOutcomes((values) => ({
                              ...values,
                              [rowKey]: event.target.value,
                            }))}
                            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800"
                          >
                            <option value="ORDER_TAKEN">Order taken</option>
                            <option value="NO_ORDER">No order</option>
                            <option value="OUTLET_CLOSED">Outlet closed</option>
                            <option value="OWNER_NOT_AVAILABLE">Owner not available</option>
                            <option value="FOLLOW_UP_REQUIRED">Follow-up required</option>
                            <option value="OTHER">Other</option>
                          </select>
                        </label>
                        <label className="text-xs font-semibold text-slate-700">
                          Remarks {needsRemarks ? '(required)' : '(optional)'}
                          <input
                            type="text"
                            maxLength={500}
                            value={checkoutRemarks[rowKey] || ''}
                            disabled={Boolean(actionState)}
                            onChange={(event) => setCheckoutRemarks((values) => ({
                              ...values,
                              [rowKey]: event.target.value,
                            }))}
                            placeholder="Add visit notes"
                            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => handleCheckOut(outlet, rowKey)}
                          disabled={Boolean(actionState)}
                          className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isBusy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Navigation className="h-4 w-4" />}
                          {isBusy ? actionState.phase : 'Get location & check out'}
                        </button>
                      </div>
                    )}

                    {status === 'PLANNED' && visitDay > today && (
                      <p className="mt-2 text-xs font-medium text-slate-500">Check-in is available on the planned visit date.</p>
                    )}
                    {actionState?.key === rowKey && (
                      <p className="mt-1 text-xs font-medium text-teal-700">{actionState.phase}</p>
                    )}
                    {actionFeedback?.key === rowKey && (
                      <p role="alert" className={`mt-2 rounded-lg px-3 py-2 text-xs font-semibold ${
                        actionFeedback.type === 'success'
                          ? 'bg-emerald-50 text-emerald-800'
                          : 'bg-rose-50 text-rose-700'
                      }`}>
                        {actionFeedback.text}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
