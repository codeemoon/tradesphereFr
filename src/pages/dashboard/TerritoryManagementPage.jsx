import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Map, Plus, RefreshCw, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { indianStates } from '../../constants/indianStates';
import { territoryService } from '../../services/territoryService';

const inputClass = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20';
const createEmptyForm = () => ({ territoryId: '', territoryName: '', states: [], cities: '' });

export default function TerritoryManagementPage() {
  const { user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const isAdmin = currentUser?.role === 'ADMIN';
  const [territories, setTerritories] = useState([]);
  const [form, setForm] = useState(createEmptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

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

  const usedStates = useMemo(
    () => new Set(territories.flatMap((territory) => territory.state || [])),
    [territories],
  );
  const filteredTerritories = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return territories;
    return territories.filter((territory) =>
      [territory.territoryId, territory.territoryName, ...(territory.state || []), ...(territory.city || [])]
        .some((value) => value?.toLowerCase().includes(query)));
  }, [territories, search]);

  const toggleState = (state) => {
    setForm((current) => ({
      ...current,
      states: current.states.includes(state)
        ? current.states.filter((item) => item !== state)
        : [...current.states, state],
    }));
  };

  const closeForm = () => {
    setFormOpen(false);
    setForm(createEmptyForm());
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!isAdmin) return;

    const cities = [...new Set(form.cities.split(/[,\n]/).map((city) => city.trim()).filter(Boolean))];
    const payload = {
      territoryId: form.territoryId.trim(),
      territoryName: form.territoryName.trim(),
      beatId: [],
      state: form.states,
      city: cities,
    };

    setSaving(true);
    try {
      await territoryService.createTerritory(payload);
      toast.success('Territory created. You can now assign beats to it.');
      closeForm();
      await loadTerritories();
    } catch (requestError) {
      toast.error(requestError.message || 'Unable to create territory.');
    } finally {
      setSaving(false);
    }
  };

  if (!isAdmin) {
    return (
      <main className="flex-1 p-6 sm:p-8">
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
          Only administrators can create territories.
        </p>
      </main>
    );
  }

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-8">
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-xs font-semibold text-slate-400">Admin</p>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Territory Management</h1>
            <p className="mt-1 text-sm font-medium text-slate-500">
              Create territories first, then assign beats and outlets to them.
            </p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={loadTerritories} disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60">
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>
            {!formOpen && (
              <button type="button" onClick={() => setFormOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0F766E]">
                <Plus className="h-4 w-4" /> Create Territory
              </button>
            )}
          </div>
        </div>

        {error && (
          <div role="alert" className="mb-5 flex items-center justify-between gap-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
            <span>{error}</span>
            <button type="button" onClick={loadTerritories} className="font-bold underline">Retry</button>
          </div>
        )}

        {formOpen && (
          <form onSubmit={handleSubmit} className="mb-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Create Territory</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Database ID and timestamps are set by the backend. Beats can be assigned after creation.
                </p>
              </div>
              <button type="button" onClick={closeForm} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-100">
                Cancel
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                Territory ID *
                <input required maxLength={100} value={form.territoryId}
                  onChange={(event) => setForm((current) => ({ ...current, territoryId: event.target.value }))}
                  placeholder="e.g. NORTH-DELHI" className={inputClass} />
              </label>
              <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                Territory name *
                <input required maxLength={150} value={form.territoryName}
                  onChange={(event) => setForm((current) => ({ ...current, territoryName: event.target.value }))}
                  placeholder="e.g. North Delhi Territory" className={inputClass} />
              </label>
            </div>

            <fieldset className="mt-5">
              <legend className="mb-2 text-xs font-bold text-slate-700">States</legend>
              <p className="mb-3 text-xs text-slate-500">Choose states for this territory. A state already assigned elsewhere is unavailable.</p>
              <div className="grid max-h-52 gap-2 overflow-y-auto rounded-xl border border-slate-200 p-3 sm:grid-cols-2 lg:grid-cols-3">
                {indianStates.map((state) => {
                  const alreadyUsed = usedStates.has(state) && !form.states.includes(state);
                  return (
                    <label key={state} className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs ${
                      alreadyUsed ? 'cursor-not-allowed text-slate-300' : 'cursor-pointer text-slate-700 hover:bg-slate-50'
                    }`}>
                      <input type="checkbox" checked={form.states.includes(state)} disabled={alreadyUsed}
                        onChange={() => toggleState(state)} />
                      {state}
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <label className="mt-5 block space-y-1.5 text-xs font-semibold text-slate-700">
              Cities
              <textarea rows={3} value={form.cities}
                onChange={(event) => setForm((current) => ({ ...current, cities: event.target.value }))}
                placeholder="Enter city names separated by commas or new lines"
                className={`${inputClass} resize-y`} />
              <span className="block text-[11px] font-normal text-slate-500">
                Each city can belong to only one territory.
              </span>
            </label>

            <div className="mt-6 flex justify-end border-t border-slate-100 pt-4">
              <button type="submit" disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0F766E] disabled:cursor-not-allowed disabled:opacity-60">
                <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Territory'}
              </button>
            </div>
          </form>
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
            <p className="mt-1 text-xs text-slate-500">Create a territory before setting up beats.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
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
                  {filteredTerritories.map((territory) => (
                    <tr key={territory.territoryId} className="align-top hover:bg-slate-50/70">
                      <td className="px-5 py-4 font-bold text-slate-900">{territory.territoryId}</td>
                      <td className="px-5 py-4 text-slate-700">{territory.territoryName}</td>
                      <td className="px-5 py-4 text-slate-700">{territory.state?.join(', ') || '—'}</td>
                      <td className="px-5 py-4 text-slate-700">{territory.city?.join(', ') || '—'}</td>
                      <td className="px-5 py-4 text-slate-700">{territory.beatId?.length || 0}</td>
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
