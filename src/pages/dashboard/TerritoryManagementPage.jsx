import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Eye, Map, MapPin, RefreshCw, ClipboardList } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/ui/PageHeader';
import { territoryService } from '../../services/territoryService';
import { beatService } from '../../services/beatService';

const inputClass = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20';

const normalizeTerritoryStates = (territory) => {
  if (Array.isArray(territory?.states) && territory.states.length > 0) {
    return territory.states
      .map((entry) => {
        if (typeof entry === 'string') {
          return { state: entry, cities: [] };
        }
        return {
          state: entry?.state || '',
          cities: Array.isArray(entry?.cities) ? entry.cities.filter(Boolean) : [],
        };
      })
      .filter((entry) => entry.state);
  }
  if (Array.isArray(territory?.state) && territory.state.length > 0) {
    return territory.state
      .filter(Boolean)
      .map((name) => ({ state: String(name), cities: [] }));
  }
  return [];
};

export default function TerritoryManagementPage() {
  const { user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const isAdmin = currentUser?.role === 'ADMIN';
  const [territories, setTerritories] = useState([]);
  const [allBeats, setAllBeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedTerritory, setSelectedTerritory] = useState(null);
  const [stateSearch, setStateSearch] = useState('');
  const [beatViewTerritory, setBeatViewTerritory] = useState(null);

  const loadTerritories = useCallback(async () => {
    if (!isAdmin) return;

    setLoading(true);
    setError('');
    try {
      const [territoryData, beatData] = await Promise.all([
        territoryService.getAllTerritories(),
        beatService.getAllBeats(),
      ]);
      if (!Array.isArray(territoryData)) {
        throw new Error('Backend returned an unexpected territory list.');
      }
      setTerritories(territoryData);
      setAllBeats(Array.isArray(beatData) ? beatData : []);
    } catch (requestError) {
      setError(requestError.message || 'Unable to load territories.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadTerritories();
  }, [loadTerritories]);

  const beatsByTerritory = useMemo(() => {
    const map = {};
    allBeats.forEach((beat) => {
      const tid = beat.territoryId;
      if (!tid) return;
      if (!map[tid]) map[tid] = [];
      map[tid].push(beat);
    });
    return map;
  }, [allBeats]);

  const beatViewGrouped = useMemo(() => {
    if (!beatViewTerritory) return [];
    const beats = beatsByTerritory[beatViewTerritory.territoryId] || [];
    const stateMap = {};
    beats.forEach((beat) => {
      const state = beat.state || 'Unknown';
      if (!stateMap[state]) stateMap[state] = [];
      stateMap[state].push(beat);
    });
    return Object.entries(stateMap)
      .map(([state, stateBeats]) => ({
        state,
        beats: stateBeats,
        totalOutlets: stateBeats.reduce((sum, b) => sum + (b.outletIds?.length || 0), 0),
      }))
      .sort((a, b) => a.state.localeCompare(b.state));
  }, [beatViewTerritory, beatsByTerritory]);

  const filteredTerritories = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return territories;
    return territories.filter((territory) => {
      const stateTexts = normalizeTerritoryStates(territory).flatMap((entry) => [
        entry.state,
        ...entry.cities,
      ]);
      return [territory.territoryId, territory.territoryName, ...stateTexts, ...(territory.city || [])]
        .some((value) => value?.toLowerCase().includes(query));
    });
  }, [territories, search]);

  const selectedTerritoryStates = useMemo(
    () => normalizeTerritoryStates(selectedTerritory),
    [selectedTerritory],
  );

  const activeStates = useMemo(() => {
    const query = stateSearch.trim().toLowerCase();
    if (!query) return selectedTerritoryStates;
    return selectedTerritoryStates.filter((entry) => (
      entry.state.toLowerCase().includes(query)
      || entry.cities.some((city) => city.toLowerCase().includes(query))
    ));
  }, [selectedTerritoryStates, stateSearch]);

  if (!isAdmin) {
    return (
      <main className="flex-1 p-3 sm:p-5 lg:p-8">
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
          Only administrators can view territories.
        </p>
      </main>
    );
  }

  if (beatViewTerritory) {
    const totalBeats = (beatsByTerritory[beatViewTerritory.territoryId] || []).length;
    const totalOutlets = beatViewGrouped.reduce((sum, g) => sum + g.totalOutlets, 0);

    return (
      <main className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 lg:p-8 scrollbar-thin">
        <div className="mx-auto max-w-[1200px]">
          <button
            type="button"
            onClick={() => setBeatViewTerritory(null)}
            className="mb-4 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
              {beatViewTerritory.territoryId}
            </p>
            <h1 className="mt-1 text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
              {beatViewTerritory.territoryName || 'Territory Beats'}
            </h1>
            <p className="mt-1 text-xs font-semibold text-slate-500">
              {totalBeats} {totalBeats === 1 ? 'beat' : 'beats'} · {totalOutlets} {totalOutlets === 1 ? 'outlet' : 'outlets'}
            </p>
          </div>

          {beatViewGrouped.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <ClipboardList className="mx-auto mb-3 h-8 w-8 text-slate-300" />
              <p className="font-bold text-slate-800">No beats in this territory</p>
            </div>
          ) : (
            <div className="space-y-4">
              {beatViewGrouped.map((group) => (
                <div key={group.state} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex items-center justify-between bg-slate-50 px-5 py-3">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-[#0D9488]" />
                      <span className="text-sm font-bold text-slate-800">{group.state}</span>
                    </div>
                    <span className="text-xs font-semibold text-slate-500">
                      {group.beats.length} {group.beats.length === 1 ? 'beat' : 'beats'} · {group.totalOutlets} outlets
                    </span>
                  </div>
                  <table className="w-full text-left text-sm">
                    <thead className="text-[11px] uppercase tracking-wide text-slate-400">
                      <tr>
                        <th className="px-5 py-2.5">Beat ID</th>
                        <th className="px-5 py-2.5">City</th>
                        <th className="px-5 py-2.5">Status</th>
                        <th className="px-5 py-2.5">Outlets</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {group.beats.map((beat) => (
                        <tr key={beat.beatId || beat.id} className="hover:bg-slate-50/70">
                          <td className="px-5 py-3 font-bold text-slate-800">{beat.beatId}</td>
                          <td className="px-5 py-3 text-slate-600">{beat.city || '—'}</td>
                          <td className="px-5 py-3">
                            <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              beat.beatStatus === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                            }`}>
                              {beat.beatStatus || '—'}
                            </span>
                          </td>
                          <td className="px-5 py-3 font-semibold text-slate-700">{beat.outletIds?.length || 0}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    );
  }

  if (selectedTerritory) {
    const totalStates = selectedTerritoryStates.length;

    return (
      <main className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 lg:p-8 scrollbar-thin">
        <div className="mx-auto max-w-[1200px]">
          <button
            type="button"
            onClick={() => {
              setSelectedTerritory(null);
              setStateSearch('');
            }}
            className="mb-4 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                {selectedTerritory.territoryId}
              </p>
              <h1 className="mt-1 text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
                {selectedTerritory.territoryName || 'Territory States'}
              </h1>
              <p className="mt-1 text-xs font-semibold text-slate-500">
                {totalStates} {totalStates === 1 ? 'state' : 'states'}
              </p>
            </div>
            {totalStates > 0 && (
              <input
                type="search"
                value={stateSearch}
                onChange={(event) => setStateSearch(event.target.value)}
                placeholder="Search state or city"
                className={`${inputClass} sm:max-w-xs`}
              />
            )}
          </div>

          {totalStates === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <MapPin className="mx-auto mb-3 h-8 w-8 text-slate-300" />
              <p className="font-bold text-slate-800">No states in this territory</p>
            </div>
          ) : activeStates.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              No states match your search.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {activeStates.map((entry, index) => (
                <div
                  key={`${entry.state}-${index}`}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-[#0D9488]">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">{entry.state}</p>
                      {entry.cities.length > 0 && (
                        <p className="text-[11px] font-semibold text-slate-400">
                          {entry.cities.length} {entry.cities.length === 1 ? 'city' : 'cities'}
                        </p>
                      )}
                    </div>
                  </div>
                  {entry.cities.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
                      {entry.cities.map((city) => (
                        <span
                          key={city}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          {city}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 lg:p-8 scrollbar-thin">
      <div className="mx-auto max-w-[1200px]">
        <PageHeader
          title="Territory Management"
          actions={
            <button type="button" onClick={loadTerritories} disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-white/25 disabled:opacity-60">
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>
          }
        />

        {error && (
          <div role="alert" className="mb-5 flex items-center justify-between gap-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
            <span>{error}</span>
            <button type="button" onClick={loadTerritories} className="font-bold underline">Retry</button>
          </div>
        )}

        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Territories</h2>
            <p className="text-xs text-slate-500">{territories.length} total</p>
          </div>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search territory, state or city"
            className={`${inputClass} sm:max-w-xs`} />
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm font-semibold text-slate-500">
            Loading...
          </div>
        ) : filteredTerritories.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <Map className="mx-auto mb-3 h-8 w-8 text-slate-300" />
            <h3 className="font-bold text-slate-800">No territories</h3>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Territory ID</th>
                    <th className="px-5 py-3">Name</th>
                    <th className="px-5 py-3">States</th>
                    <th className="px-5 py-3">Beats</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTerritories.map((territory) => {
                    const stateCount = normalizeTerritoryStates(territory).length;
                    const beatCount = (beatsByTerritory[territory.territoryId] || []).length;
                    return (
                      <tr key={territory.territoryId} className="align-middle hover:bg-slate-50/70">
                        <td className="px-5 py-4 font-bold text-slate-900">{territory.territoryId}</td>
                        <td className="px-5 py-4 text-slate-700">{territory.territoryName}</td>
                        <td className="px-5 py-4">
                          {stateCount > 0 ? (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedTerritory(territory);
                                setStateSearch('');
                              }}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-teal-300 hover:bg-teal-50/60 hover:text-teal-800"
                            >
                              <Eye className="h-3.5 w-3.5 text-[#0D9488]" />
                              View ({stateCount})
                            </button>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          {beatCount > 0 ? (
                            <button
                              type="button"
                              onClick={() => setBeatViewTerritory(territory)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-teal-300 hover:bg-teal-50/60 hover:text-teal-800"
                            >
                              <ClipboardList className="h-3.5 w-3.5 text-[#0D9488]" />
                              View ({beatCount})
                            </button>
                          ) : (
                            <span className="text-slate-400">0</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
