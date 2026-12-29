import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Eye, MapPinned, Plus, RefreshCw, Save, Trash2, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/ui/PageHeader';
import { confirmAction } from '../../components/ui/confirm';
import { beatService } from '../../services/beatService';
import { outletService } from '../../services/outletService';
import { indianStates } from '../../constants/indianStates';
import BeatOutletsPage from './BeatOutletsPage';

const beatDays = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const beatFrequencies = ['DAILY', 'WEEKLY', 'MONTHLY', 'ALTERNATE_DAYS'];
const beatStatuses = ['ACTIVE', 'INACTIVE', 'BLOCKED'];
const emptyForm = {
  beatId: '',
  territoryId: '',
  state: '',
  city: '',
  outletIds: [],
  beatDays: [],
  frequency: 'WEEKLY',
  beatStatus: 'ACTIVE',
};

const inputClass = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20';

export default function BeatManagementPage() {
  const { user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const isAdmin = currentUser?.role === 'ADMIN';
  const isSalesOfficer = currentUser?.role === 'SALES_OFFICER';
  const isBeatManager = ['SALES_OFFICER', 'SUPERVISOR'].includes(currentUser?.role);
  const canManageBeats = isAdmin || isBeatManager;
  const assignableRoles = useMemo(() => (
    currentUser?.role === 'SALES_OFFICER'
      ? ['SALES_REPRESENTATIVE', 'SUPERVISOR', 'PROMOTER']
      : ['PROMOTER']
  ), [currentUser?.role]);
  const [beats, setBeats] = useState([]);
  const [selectedBeatForView, setSelectedBeatForView] = useState(null);
  const [territories, setTerritories] = useState([]);
  const [teamUsers, setTeamUsers] = useState([]);
  const [assignmentSelections, setAssignmentSelections] = useState({});
  const [outlets, setOutlets] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingBeatId, setEditingBeatId] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingOutlets, setLoadingOutlets] = useState(false);
  const [outletStatesById, setOutletStatesById] = useState({});
  const [resolvingOutletStates, setResolvingOutletStates] = useState(false);
  const outletStateCacheRef = useRef({});
  const [saving, setSaving] = useState(false);
  const [assigningBeatId, setAssigningBeatId] = useState('');
  const [pageError, setPageError] = useState('');
  const [outletError, setOutletError] = useState('');
  const [outletSearch, setOutletSearch] = useState('');
  const [search, setSearch] = useState('');

  const loadPageData = useCallback(async () => {
    if (!canManageBeats) return;

    setLoading(true);
    setPageError('');
    try {
      const [beatList, territoryList, activeUsers] = await Promise.all([
        isAdmin ? beatService.getAllBeats() : beatService.getAssignableBeats(),
        isAdmin ? beatService.getTerritories() : Promise.resolve([]),
        isBeatManager ? beatService.getAssignableUsers() : Promise.resolve([]),
      ]);

      if (!Array.isArray(beatList) || !Array.isArray(territoryList) || !Array.isArray(activeUsers)) {
        throw new Error('Backend returned an unexpected response while loading beat management data.');
      }

      setBeats(beatList);
      setTerritories(territoryList);
      setTeamUsers(activeUsers.filter((user) => assignableRoles.includes(user.role)));
    } catch (error) {
      setPageError(error.message || 'Unable to load beat management data.');
    } finally {
      setLoading(false);
    }
  }, [assignableRoles, canManageBeats, isAdmin, isBeatManager]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadPageData();
  }, [loadPageData]);

  const loadOutlets = useCallback(async (territoryId) => {
    if (!territoryId) {
      setOutlets([]);
      setOutletError('');
      return;
    }

    setLoadingOutlets(true);
    setOutletError('');
    try {
      const list = await beatService.getActiveOutletsByTerritory(territoryId);
      if (!Array.isArray(list)) {
        throw new Error('Backend returned an unexpected outlet list.');
      }
      setOutlets(list);
    } catch (error) {
      setOutlets([]);
      setOutletError(error.message || 'Unable to load active outlets for this territory.');
    } finally {
      setLoadingOutlets(false);
    }
  }, []);

  useEffect(() => {
    if (formOpen && form.territoryId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadOutlets(form.territoryId);
    }
  }, [formOpen, form.territoryId, loadOutlets]);

  useEffect(() => {
    const selectedState = form.state.trim();
    if (!formOpen || !selectedState || outlets.length === 0) return undefined;

    const missingOutlets = outlets.filter((outlet) => {
      if (!outlet?.id) return false;
      if (outlet.state || outlet.address?.state) return false;
      return !Object.prototype.hasOwnProperty.call(outletStateCacheRef.current, outlet.id);
    });

    if (missingOutlets.length === 0) return undefined;

    let active = true;
    const resolveOutletStates = async () => {
      await Promise.resolve();
      if (!active) return;
      setResolvingOutletStates(true);
      try {
        const chunkSize = 8;
        for (let index = 0; index < missingOutlets.length; index += chunkSize) {
          if (!active) return;
          const chunk = missingOutlets.slice(index, index + chunkSize);
          const results = await Promise.allSettled(
            chunk.map(async (outlet) => {
              const detail = await outletService.getOutletById(outlet.id);
              return [outlet.id, detail?.address?.state || ''];
            }),
          );

          if (!active) return;
          const batchUpdates = {};
          results.forEach((result) => {
            if (result.status === 'fulfilled') {
              const [id, stateValue] = result.value;
              outletStateCacheRef.current[id] = stateValue;
              batchUpdates[id] = stateValue;
            }
          });

          if (Object.keys(batchUpdates).length > 0) {
            setOutletStatesById((prev) => ({ ...prev, ...batchUpdates }));
          }
        }
      } finally {
        if (active) {
          setResolvingOutletStates(false);
        }
      }
    };

    void resolveOutletStates();

    return () => {
      active = false;
      setResolvingOutletStates(false);
    };
  }, [formOpen, form.state, outlets]);

  const filteredBeats = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return beats;
    return beats.filter((beat) =>
      [beat.beatId, beat.userName, beat.territoryId, beat.city, beat.state,
        ...(Array.isArray(beat.assignedUserNames) ? beat.assignedUserNames : [])]
        .some((value) => value?.toLowerCase().includes(query)));
  }, [beats, search]);
  const selectedTerritory = territories.find((territory) => territory.territoryId === form.territoryId);
  const territoryStateNames = Array.isArray(selectedTerritory?.states)
    ? selectedTerritory.states.map((s) => s.state).filter(Boolean)
    : [];
  const territoryStates = territoryStateNames.length > 0 ? territoryStateNames : indianStates;
  const selectedTerritoryState = selectedTerritory?.states?.find((s) => s.state === form.state);
  const citiesForState = selectedTerritoryState?.cities?.filter(Boolean) || [];
  const getOutletState = useCallback(
    (outlet) => (outlet.state || outlet.address?.state || outletStatesById[outlet.id] || '').trim(),
    [outletStatesById],
  );
  const hasOutletState = useMemo(
    () => outlets.some((outlet) => Boolean(outlet.state || outlet.address?.state)),
    [outlets],
  );
  const hasAnyResolvedState = useMemo(
    () => outlets.some((outlet) => Boolean(getOutletState(outlet))),
    [outlets, getOutletState],
  );
  const outletToBeatMap = useMemo(() => {
    const map = {};
    beats.forEach((beat) => {
      if (editingBeatId && beat.beatId === editingBeatId) return;
      (beat.outletIds || []).forEach((oid) => {
        map[oid] = beat.beatId;
      });
    });
    return map;
  }, [beats, editingBeatId]);

  const filteredOutlets = useMemo(() => {
    const query = outletSearch.trim().toLowerCase();
    const stateQuery = form.state.trim().toLowerCase();
    const cityQuery = form.city.trim().toLowerCase();

    return outlets.filter((outlet) => {
      const outletState = getOutletState(outlet).toLowerCase();
      const outletCity = (outlet.city || outlet.address?.city || '').trim().toLowerCase();

      if (stateQuery) {
        const isStateResolved = Boolean(outlet.state || outlet.address?.state)
          || Object.prototype.hasOwnProperty.call(outletStatesById, outlet.id);
        if (outletState && outletState !== stateQuery) return false;
        if (!outletState && (hasOutletState || (isStateResolved && hasAnyResolvedState))) return false;
      }
      if (cityQuery && !outletCity.includes(cityQuery)) {
        return false;
      }
      if (!query) return true;
      return [outlet.outletCode, outlet.name, outlet.city, outletState]
        .some((value) => value?.toLowerCase().includes(query));
    });
  }, [outlets, outletSearch, form.state, form.city, hasOutletState, hasAnyResolvedState, outletStatesById, getOutletState]);

  const updateForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const openCreateForm = () => {
    if (!isAdmin) return;
    setEditingBeatId('');
    setForm({
      ...emptyForm,
      territoryId: territories[0]?.territoryId || '',
    });
    setFormOpen(true);
  };

  const openEditForm = (beat) => {
    if (!isAdmin) return;
    setEditingBeatId(beat.beatId);
    setForm({
      beatId: beat.beatId || '',
      territoryId: beat.territoryId || '',
      state: beat.state || '',
      city: beat.city || '',
      outletIds: Array.isArray(beat.outletIds) ? beat.outletIds : [],
      beatDays: Array.isArray(beat.beatDays) ? beat.beatDays : [],
      frequency: beat.frequency || 'WEEKLY',
      beatStatus: beat.beatStatus || 'ACTIVE',
    });
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingBeatId('');
    setForm(emptyForm);
    setOutlets([]);
    setOutletError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!isAdmin) return;
    const payload = {
      beatId: form.beatId.trim(),
      territoryId: form.territoryId,
      state: form.state.trim(),
      city: form.city.trim(),
      outletIds: form.outletIds.map((outletId) => (
        outlets.find((outlet) => outlet.id === outletId || outlet.outletCode === outletId)?.id || outletId
      )),
      beatDays: form.beatDays,
      frequency: form.frequency,
      beatStatus: form.beatStatus,
    };

    setSaving(true);
    try {
      if (editingBeatId) {
        await beatService.updateBeat(editingBeatId, payload);
        toast.success('Beat updated successfully.');
      } else {
        await beatService.createBeat(payload);
        toast.success('Beat created successfully.');
      }
      closeForm();
      await loadPageData();
    } catch (error) {
      toast.error(error.message || 'Unable to save beat.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (beat) => {
    if (!isAdmin) return;
    const confirmed = await confirmAction({
      title: 'Delete beat?',
      message: `Permanently delete beat "${beat.beatId}"?`,
      confirmLabel: 'Delete beat',
      tone: 'danger',
    });
    if (!confirmed) return;

    try {
      await beatService.deleteBeat(beat.beatId);
      toast.success('Beat deleted successfully.');
      await loadPageData();
    } catch (error) {
      toast.error(error.message || 'Unable to delete beat.');
    }
  };

  const [unassigningKey, setUnassigningKey] = useState('');

  const handleUnassignBeat = async (beat, userId) => {
    const key = `${beat.beatId}:${userId}`;
    setUnassigningKey(key);
    try {
      await beatService.unassignBeat(beat.beatId, userId);
      toast.success('User removed from beat.');
      await loadPageData();
    } catch (error) {
      toast.error(error.message || 'Unable to remove user.');
    } finally {
      setUnassigningKey('');
    }
  };

  const handleAssignBeat = async (beat) => {
    const assignedUserId = assignmentSelections[beat.beatId] || '';
    if (!assignedUserId) {
      toast.error('Select a team member before assigning this beat.');
      return;
    }

    setAssigningBeatId(beat.beatId);
    try {
      await beatService.assignBeat(beat.beatId, assignedUserId);
      toast.success('Beat assigned successfully.');
      setAssignmentSelections((current) => ({ ...current, [beat.beatId]: '' }));
      await loadPageData();
    } catch (error) {
      toast.error(error.message || 'Unable to assign this beat.');
    } finally {
      setAssigningBeatId('');
    }
  };

  if (selectedBeatForView) {
    return (
      <BeatOutletsPage
        beat={selectedBeatForView}
        onBack={() => setSelectedBeatForView(null)}
        backLabel="Back"
        showAssignmentInfo
      />
    );
  }

  const toggleArrayValue = (field, value) => {
    setForm((current) => {
      const values = current[field];
      return {
        ...current,
        [field]: values.includes(value)
          ? values.filter((item) => item !== value)
          : [...values, value],
      };
    });
  };

  const toggleOutlet = (outlet) => {
    setForm((current) => {
      const selected = current.outletIds.includes(outlet.id)
        || current.outletIds.includes(outlet.outletCode);
      const outletReferences = [outlet.id, outlet.outletCode].filter(Boolean);
      return {
        ...current,
        outletIds: selected
          ? current.outletIds.filter((value) => !outletReferences.includes(value))
          : [...current.outletIds.filter((value) => !outletReferences.includes(value)), outlet.id],
      };
    });
  };

  if (!canManageBeats) {
    return (
      <main className="flex-1 p-6 sm:p-8">
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
          Beat management is available to administrators, Sales Officers and Supervisors.
        </p>
      </main>
    );
  }

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 lg:p-5">
      <div className="w-full">
        <PageHeader
          title={isAdmin ? 'Beat Management' : 'Assign Beats'}
          actions={
            <div className="flex gap-2">
              <button type="button" onClick={loadPageData} disabled={loading}
                className="inline-flex items-center gap-1.5 sm:gap-2 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 px-3 py-2 sm:px-4 sm:py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-white/25 disabled:opacity-60">
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
              </button>
              {isAdmin && !formOpen && (
                <button type="button" onClick={openCreateForm}
                  className="inline-flex items-center gap-1.5 sm:gap-2 rounded-xl bg-white px-3 py-2 sm:px-4 sm:py-2.5 text-xs sm:text-sm font-bold text-[#0D9488] shadow-sm hover:bg-white/90">
                  <Plus className="h-4 w-4" /> Create Beat
                </button>
              )}
            </div>
          }
        />

        {pageError && (
          <div role="alert" className="mb-4 sm:mb-5 flex items-center justify-between gap-3 sm:gap-4 rounded-xl border border-rose-200 bg-rose-50 p-3 sm:p-4 text-xs sm:text-sm font-medium text-rose-700">
            <span>{pageError}</span>
            <button type="button" onClick={loadPageData} className="font-bold underline">Retry</button>
          </div>
        )}

        {formOpen && isAdmin && (
          <form onSubmit={handleSubmit} className="mb-5 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4 lg:p-5">
            <div className="mb-4 flex items-start justify-between gap-4">
              <h2 className="text-lg font-bold text-slate-900">{editingBeatId ? 'Update Beat' : 'Create Beat'}</h2>
              <button type="button" onClick={closeForm} aria-label="Close form" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                Beat ID *
                <input required maxLength={100} value={form.beatId} onChange={(event) => updateForm('beatId', event.target.value)}
                  placeholder="e.g. BEAT-DEL-001" className={inputClass} />
              </label>
              <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                Territory *
                <select required value={form.territoryId} onChange={(event) => {
                  setForm((current) => ({
                    ...current,
                    territoryId: event.target.value,
                    state: '',
                    outletIds: [],
                  }));
                }} className={inputClass}>
                  <option value="">Select territory</option>
                  {territories.map((territory) => (
                    <option key={territory.territoryId} value={territory.territoryId}>
                      {territory.territoryName || territory.territoryId}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                State
                <select value={form.state} onChange={(event) => { updateForm('state', event.target.value); updateForm('city', ''); }} className={inputClass}>
                  <option value="">Select state</option>
                  {territoryStates.map((state) => <option key={state} value={state}>{state}</option>)}
                </select>
              </label>
              <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                City
                {citiesForState.length > 0 ? (
                  <select value={form.city} onChange={(event) => updateForm('city', event.target.value)} className={inputClass}>
                    <option value="">Select city</option>
                    {citiesForState.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                ) : (
                  <input maxLength={100} value={form.city} onChange={(event) => updateForm('city', event.target.value)}
                    placeholder="City" className={inputClass} />
                )}
              </label>
              <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                Frequency *
                <select required value={form.frequency} onChange={(event) => updateForm('frequency', event.target.value)} className={inputClass}>
                  {beatFrequencies.map((frequency) => <option key={frequency} value={frequency}>{frequency.replaceAll('_', ' ')}</option>)}
                </select>
              </label>
              <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                Status *
                <select required value={form.beatStatus} onChange={(event) => updateForm('beatStatus', event.target.value)} className={inputClass}>
                  {beatStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
              </label>
            </div>

            <fieldset className="mt-5">
              <legend className="mb-2 text-xs font-bold text-slate-700">Visit days</legend>
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {beatDays.map((day) => (
                  <label key={day} className={`cursor-pointer rounded-lg border px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs font-semibold transition ${
                    form.beatDays.includes(day) ? 'border-teal-600 bg-teal-50 text-teal-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}>
                    <input type="checkbox" className="sr-only" checked={form.beatDays.includes(day)}
                      onChange={() => toggleArrayValue('beatDays', day)} />
                    {day.slice(0, 3)}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="mt-5">
              <legend className="mb-2 text-xs font-bold text-slate-700">
                Add outlets{form.outletIds.length > 0 ? ` (${form.outletIds.length} selected)` : ''}
              </legend>
              {!form.territoryId ? (
                <p className="text-xs text-slate-500">Select a territory first.</p>
              ) : loadingOutlets ? (
                <p className="text-xs text-slate-500">Loading...</p>
              ) : outletError ? (
                <p role="alert" className="text-xs font-medium text-rose-700">{outletError}</p>
              ) : outlets.length === 0 ? (
                <p className="text-xs text-slate-500">No active outlets found for this territory. The beat can still be saved without outlets.</p>
              ) : (
                <>
                  <input value={outletSearch} onChange={(event) => setOutletSearch(event.target.value)}
                    placeholder="Search outlet name, code, city or state" className={`${inputClass} mb-3 sm:max-w-sm`} />
                  {resolvingOutletStates && (
                    <p className="mb-2 text-xs text-slate-500">Filtering outlets by state...</p>
                  )}
                  {filteredOutlets.length === 0 ? (
                    <p className="text-xs text-slate-500">No outlets match the selected filters.</p>
                  ) : (
                    <div className="grid max-h-52 gap-2 overflow-y-auto scrollbar-thin rounded-xl border border-slate-200 p-2 sm:p-3 sm:grid-cols-2 lg:grid-cols-3">
                      {filteredOutlets.map((outlet) => {
                        const outletState = getOutletState(outlet);
                        const assignedBeat = outletToBeatMap[outlet.id] || outletToBeatMap[outlet.outletCode];
                        const isDisabled = Boolean(assignedBeat);
                        return (
                          <label key={outlet.id} className={`flex items-start gap-2 rounded-lg p-2 text-xs ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-slate-50'}`}>
                            <input type="checkbox"
                              checked={isDisabled || form.outletIds.includes(outlet.id) || form.outletIds.includes(outlet.outletCode)}
                              disabled={isDisabled}
                              onChange={() => !isDisabled && toggleOutlet(outlet)} />
                            <span className="min-w-0">
                              <span className="block truncate font-semibold text-slate-800">{outlet.name || 'Unnamed outlet'}</span>
                              {(outlet.outletCode || outlet.city || outletState) && (
                                <span className="block text-slate-500">
                                  {[outlet.outletCode ? `Code: ${outlet.outletCode}` : null, outlet.city, outletState].filter(Boolean).join(' · ')}
                                </span>
                              )}
                              {isDisabled && (
                                <span className="block text-amber-600 font-medium">Already in: {assignedBeat}</span>
                              )}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </fieldset>

            <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button type="button" onClick={closeForm} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                Cancel
              </button>
              <button type="submit" disabled={saving || territories.length === 0}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0F766E] disabled:cursor-not-allowed disabled:opacity-60">
                <Save className="h-4 w-4" /> {saving ? 'Saving...' : editingBeatId ? 'Save Changes' : 'Create Beat'}
              </button>
            </div>
          </form>
        )}

        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">All Beats</h2>
            <p className="text-xs text-slate-500">
              {beats.length} {isAdmin ? 'total' : 'available or assigned to your team'}
            </p>
          </div>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search beat, assignee or territory"
            className={`${inputClass} sm:max-w-xs`} />
        </div>

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm font-semibold text-slate-500">
            Loading...
          </div>
        ) : filteredBeats.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
            <MapPinned className="mx-auto mb-3 h-8 w-8 text-slate-300" />
            <h3 className="font-bold text-slate-800">No beats</h3>
          </div>
        ) : (
          <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="overflow-x-auto scrollbar-thin">
              <table className={`w-full ${isAdmin ? 'min-w-[780px]' : isSalesOfficer ? 'min-w-[1000px]' : 'min-w-[900px]'} table-fixed text-left text-xs sm:text-sm`}>
                <thead className="bg-slate-50 text-[10px] sm:text-[11px] uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="w-[110px] px-3 sm:px-4 py-2 sm:py-2.5">Beat ID</th>
                    <th className="w-[170px] px-3 sm:px-4 py-2 sm:py-2.5">Territory / Location</th>
                    <th className="w-[190px] px-3 sm:px-4 py-2 sm:py-2.5">Schedule</th>
                    <th className="w-[90px] px-3 sm:px-4 py-2 sm:py-2.5">Status</th>
                    <th className={`${isAdmin ? 'w-[150px]' : isSalesOfficer ? 'w-[360px]' : 'w-[270px]'} px-3 sm:px-4 py-2 sm:py-2.5 text-right`}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredBeats.map((beat) => (
                    <tr key={beat.beatId} className="hover:bg-slate-50/70">
                      <td className="px-3 sm:px-4 py-2.5 sm:py-3 font-bold text-slate-900">{beat.beatId}</td>
                      <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-slate-700">
                        <span className="block">{beat.territoryId || '—'}</span>
                        <span className="block truncate text-[11px] text-slate-400">{[beat.city, beat.state].filter(Boolean).join(', ') || '—'}</span>
                      </td>
                      <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-slate-700">
                        <span className="block">{beat.frequency || '—'}</span>
                        <span className="block truncate text-[11px] text-slate-400">{Array.isArray(beat.beatDays) ? beat.beatDays.join(', ') : '—'}</span>
                      </td>
                      <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-slate-700">{beat.beatStatus || '—'}</td>
                      <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-right">
                        <div className={`flex items-center justify-end gap-1.5`}>
                          <button
                            type="button"
                            onClick={() => setSelectedBeatForView(beat)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-teal-200 hover:bg-teal-50 hover:text-teal-800"
                            aria-label={`View ${beat.beatId} details and outlets`}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </button>
                          {isAdmin && (
                            <>
                              <button type="button" onClick={() => openEditForm(beat)}
                                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                                Edit
                              </button>
                              <button type="button" onClick={() => handleDelete(beat)} aria-label={`Delete ${beat.beatId}`}
                                className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </>
                          )}
                          {isBeatManager && !isAdmin && (
                            <div className="flex items-center gap-1.5">
                              {Array.isArray(beat.assignedUserIds) && beat.assignedUserIds.length > 0 && (
                                <select
                                  value=""
                                  onChange={(event) => {
                                    if (event.target.value) handleUnassignBeat(beat, event.target.value);
                                  }}
                                  className="max-w-[150px] rounded-lg border border-rose-200 bg-white px-2 py-1.5 text-xs text-slate-700"
                                >
                                  <option value="">Remove user</option>
                                  {beat.assignedUserIds.map((uid, idx) => {
                                    const name = beat.assignedUserNames?.[idx] || uid;
                                    const resolvedUser = teamUsers.find((u) => u.id === uid);
                                    const displayName = resolvedUser?.fullName || resolvedUser?.userName || name;
                                    return <option key={uid} value={uid}>{displayName}</option>;
                                  })}
                                </select>
                              )}
                              <select
                                value={assignmentSelections[beat.beatId] ?? ''}
                                onChange={(event) => setAssignmentSelections((current) => ({
                                  ...current,
                                  [beat.beatId]: event.target.value,
                                }))}
                                className="max-w-[170px] rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700"
                                aria-label={`Select assignee for ${beat.beatId}`}
                              >
                                <option value="">Select team member</option>
                                {teamUsers
                                  .filter((user) => !(Array.isArray(beat.assignedUserIds) && beat.assignedUserIds.includes(user.id)))
                                  .map((user) => (
                                  <option key={user.id} value={user.id}>
                                    {user.fullName || user.userName} ({user.role.replaceAll('_', ' ')})
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={() => handleAssignBeat(beat)}
                                disabled={assigningBeatId === beat.beatId || teamUsers.length === 0}
                                className="rounded-lg bg-[#0D9488] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0F766E] disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                {assigningBeatId === beat.beatId ? 'Saving...' : 'Assign'}
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
