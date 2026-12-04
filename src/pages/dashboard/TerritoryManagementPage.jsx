import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Eye, Map, MapPin, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { territoryService } from '../../services/territoryService';

const inputClass = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20';

const normalizeTerritoryStates = (territory) => {
  if (Array.isArray(territory?.states) && territory.states.length > 0) {
    return territory.states
      .map((entry) => {
        if (typeof entry === 'string') {
          return { state: entry, districts: [] };
        }
        return {
          state: entry?.state || '',
          districts: Array.isArray(entry?.districts) ? entry.districts.filter(Boolean) : [],
        };
      })
      .filter((entry) => entry.state);
  }
  if (Array.isArray(territory?.state) && territory.state.length > 0) {
    return territory.state
      .filter(Boolean)
      .map((name) => ({ state: String(name), districts: [] }));
  }
  return [];
};

export default function TerritoryManagementPage() {
  const { user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const isAdmin = currentUser?.role === 'ADMIN';
  const [territories, setTerritories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedTerritory, setSelectedTerritory] = useState(null);
  const [stateSearch, setStateSearch] = useState('');

  const loadTerritories = useCallback(async () => {
    if (!isAdmin) return;

    setLoading(true);
    setError('');
    try {
      const data = await territoryService.getAllTerritories();
      if (!Array.isArray(data)) {
        throw new Error('Backend returned an unexpected territory list.');
      }
      setTerritories(data);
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

  const filteredTerritories = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return territories;
    return territories.filter((territory) => {
      const stateTexts = normalizeTerritoryStates(territory).flatMap((entry) => [
        entry.state,
        ...entry.districts,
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
      || entry.districts.some((district) => district.toLowerCase().includes(query))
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
            Back to Territories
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
                placeholder="Search state or district"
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
                      {entry.districts.length > 0 && (
                        <p className="text-[11px] font-semibold text-slate-400">
                          {entry.districts.length} {entry.districts.length === 1 ? 'district' : 'districts'}
                        </p>
                      )}
                    </div>
                  </div>
                  {entry.districts.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
                      {entry.districts.map((district) => (
                        <span
                          key={district}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          {district}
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
        <div className="mb-4 sm:mb-6 flex flex-col gap-3 sm:gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1 sm:mb-2 text-xs font-semibold text-slate-400">Admin</p>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-slate-900">Territory Management</h1>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={loadTerritories} disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60">
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>
          </div>
        </div>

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
            Loading territories...
          </div>
        ) : filteredTerritories.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <Map className="mx-auto mb-3 h-8 w-8 text-slate-300" />
            <h3 className="font-bold text-slate-800">No territories found</h3>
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
                    <th className="px-5 py-3">Cities</th>
                    <th className="px-5 py-3">Beats</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTerritories.map((territory) => {
                    const stateCount = normalizeTerritoryStates(territory).length;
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
                        <td className="px-5 py-4 text-slate-700">{territory.city?.join(', ') || '—'}</td>
                        <td className="px-5 py-4 text-slate-700">{territory.beatId?.length || 0}</td>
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
