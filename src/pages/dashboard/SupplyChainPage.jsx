import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  Edit2,
  Eye,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Truck,
  Warehouse,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/ui/PageHeader';
import { outletService } from '../../services/outletService';
import { supplyChainService } from '../../services/supplyChainService';
import { territoryService } from '../../services/territoryService';

const entityConfigs = {
  WAREHOUSE: {
    singular: 'Warehouse',
    plural: 'Warehouses',
    icon: Warehouse,
    idField: 'warehouseId',
    nameField: 'warehouseName',
    linkField: 'associatedDistributors',
    linkLabel: 'Associated Distributors',
    idPlaceholder: 'e.g. WH-NORTH-01',
    namePlaceholder: 'e.g. Delhi Central Warehouse',
    emptyLinksText: 'No distributors associated.',
  },
  DISTRIBUTOR: {
    singular: 'Distributor',
    plural: 'Distributors',
    icon: Truck,
    idField: 'distributorId',
    nameField: 'distributorName',
    linkField: 'associatedOutlets',
    linkLabel: 'Associated Outlets',
    idPlaceholder: 'e.g. DIST-DEL-01',
    namePlaceholder: 'e.g. Metro Agri Distributors',
    emptyLinksText: 'No outlets associated.',
  },
};

const codePattern = /^[A-Za-z0-9][A-Za-z0-9_-]{1,29}$/;
const inputClass = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20';
const emptyForm = { code: '', name: '', address: '', territoryId: '', state: '', city: '', links: [] };
const normalizeText = (value) => (value || '').trim().toLowerCase();

export default function SupplyChainPage({ entity = 'WAREHOUSE' }) {
  const config = entityConfigs[entity] || entityConfigs.WAREHOUSE;
  const Icon = config.icon;
  const isWarehouse = entity === 'WAREHOUSE';

  const { user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const isAdmin = currentUser?.role === 'ADMIN';

  const [items, setItems] = useState([]);
  const [linkOptions, setLinkOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [search, setSearch] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [linkSearch, setLinkSearch] = useState('');
  const [saving, setSaving] = useState(false);

  const [territories, setTerritories] = useState([]);

  const [viewingItem, setViewingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setPageError('');

    const [primaryResult, optionsResult, terrResult] = await Promise.allSettled([
      isWarehouse ? supplyChainService.getWarehouses() : supplyChainService.getDistributors(),
      isWarehouse ? supplyChainService.getDistributors() : outletService.getAllOutlets(),
      territoryService.getAllTerritories(),
    ]);

    if (primaryResult.status === 'fulfilled' && Array.isArray(primaryResult.value)) {
      setItems(primaryResult.value);
    } else {
      setItems([]);
      setPageError(
        primaryResult.status === 'rejected'
          ? primaryResult.reason?.message || `Unable to load ${config.plural.toLowerCase()}.`
          : `Backend returned an unexpected ${config.plural.toLowerCase()} response.`,
      );
    }

    if (optionsResult.status === 'fulfilled' && Array.isArray(optionsResult.value)) {
      const normalized = optionsResult.value
        .map((entry) => (
          isWarehouse
            ? {
                value: entry.distributorId,
                title: entry.distributorName || entry.distributorId,
                subtitle: [entry.distributorId, entry.address].filter(Boolean).join(' · '),
              }
            : {
                value: entry.outletCode,
                territoryId: entry.territoryId,
                state: entry.state,
                city: entry.city,
                title: entry.name || entry.outletCode,
                subtitle: [entry.outletCode, entry.city, entry.state, entry.status].filter(Boolean).join(' · '),
              }
        ))
        .filter((entry) => Boolean(entry.value));
      setLinkOptions(normalized);
    } else {
      setLinkOptions([]);
    }

    if (terrResult.status === 'fulfilled' && Array.isArray(terrResult.value)) {
      setTerritories(terrResult.value);
    }

    setLoading(false);
  }, [isAdmin, isWarehouse, config.plural]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  const linkLabelMap = useMemo(() => {
    const map = new Map();
    linkOptions.forEach((opt) => map.set(opt.value, opt.title));
    return map;
  }, [linkOptions]);

  const formatLinkLabel = useCallback((code) => {
    const title = linkLabelMap.get(code);
    return title && title !== code ? `${title} (${code})` : code;
  }, [linkLabelMap]);

  const selectedTerritory = useMemo(() => {
    if (!form.territoryId) return null;
    return territories.find((t) => t.territoryId === form.territoryId) || null;
  }, [form.territoryId, territories]);

  const territoryStates = useMemo(() => {
    if (!selectedTerritory?.states) return [];
    return selectedTerritory.states.map((s) => s.state).filter(Boolean);
  }, [selectedTerritory]);

  const territoryCities = useMemo(() => {
    if (!selectedTerritory?.states || !form.state) return [];
    const stateObj = selectedTerritory.states.find((s) => s.state === form.state);
    return stateObj?.cities || [];
  }, [selectedTerritory, form.state]);

  // Only the Add Distributor form narrows outlets by territory, state and city
  const filterTerritoryId = !isWarehouse && formOpen && !editingItem ? form.territoryId : '';

  const matchesLocation = useCallback((outlet) => {
    if (!filterTerritoryId) return true;
    if (outlet.territoryId !== filterTerritoryId) return false;
    if (form.state && normalizeText(outlet.state) !== normalizeText(form.state)) return false;
    return !form.city || normalizeText(outlet.city) === normalizeText(form.city);
  }, [filterTerritoryId, form.state, form.city]);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return items;
    return items.filter((item) => {
      const links = Array.isArray(item[config.linkField]) ? item[config.linkField] : [];
      const linkLabels = links.map((code) => formatLinkLabel(code));
      return [
        item[config.idField],
        item[config.nameField],
        item.address,
        item.state,
        item.city,
        ...linkLabels,
      ].some((value) => value?.toLowerCase().includes(query));
    });
  }, [items, search, config, formatLinkLabel]);

  const filteredLinkOptions = useMemo(() => {
    const query = linkSearch.trim().toLowerCase();
    const extraCodes = form.links.filter(
      (code) => !linkOptions.some((opt) => opt.value === code),
    );
    const combined = [
      ...extraCodes.map((code) => ({ value: code, title: code, subtitle: 'Saved reference' })),
      // Outlets already ticked stay visible even when they are outside the chosen location
      ...linkOptions.filter((opt) => matchesLocation(opt) || form.links.includes(opt.value)),
    ];
    if (!query) return combined;
    return combined.filter((opt) => (
      [opt.title, opt.value, opt.subtitle].some((value) => value?.toLowerCase().includes(query))
    ));
  }, [linkOptions, linkSearch, form.links, matchesLocation]);

  const openCreateModal = () => {
    if (!isAdmin) return;
    setEditingItem(null);
    setForm(emptyForm);
    setLinkSearch('');
    setFormOpen(true);
  };

  const openEditModal = (item) => {
    if (!isAdmin || !item) return;
    setEditingItem(item);
    const matchedTerritory = item.state
      ? territories.find((t) => t.states?.some((s) => s.state === item.state))
      : null;
    setForm({
      code: item[config.idField] || '',
      name: item[config.nameField] || '',
      address: item.address || '',
      territoryId: matchedTerritory?.territoryId || '',
      state: item.state || '',
      city: item.city || '',
      links: Array.isArray(item[config.linkField]) ? [...item[config.linkField]] : [],
    });
    setLinkSearch('');
    setFormOpen(true);
  };

  const closeForm = () => {
    if (saving) return;
    setFormOpen(false);
    setEditingItem(null);
    setForm(emptyForm);
    setLinkSearch('');
  };

  const toggleLinkValue = (code) => {
    setForm((prev) => ({
      ...prev,
      links: prev.links.includes(code)
        ? prev.links.filter((item) => item !== code)
        : [...prev.links, code],
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!isAdmin) return;

    const trimmedCode = form.code.trim().toUpperCase();
    const trimmedName = form.name.trim();
    const trimmedAddress = form.address.trim();

    if (!trimmedName) {
      toast.error(`${config.singular} name is required.`);
      return;
    }

    if (!editingItem && !codePattern.test(trimmedCode)) {
      toast.error(`${config.singular} ID must be 2 to 30 characters using letters, digits, _ or -.`);
      return;
    }

    const payload = {
      [config.idField]: editingItem ? editingItem[config.idField] : trimmedCode,
      [config.nameField]: trimmedName,
      address: trimmedAddress,
      state: form.state.trim(),
      city: form.city.trim(),
      [config.linkField]: form.links,
    };

    setSaving(true);
    try {
      if (isWarehouse) {
        if (editingItem) {
          await supplyChainService.updateWarehouse(editingItem.warehouseId, payload);
          toast.success('Warehouse updated.');
        } else {
          await supplyChainService.createWarehouse(payload);
          toast.success('Warehouse created.');
        }
      } else if (editingItem) {
        await supplyChainService.updateDistributor(editingItem.distributorId, payload);
        toast.success('Distributor updated.');
      } else {
        await supplyChainService.createDistributor(payload);
        toast.success('Distributor created.');
      }

      setFormOpen(false);
      setEditingItem(null);
      setForm(emptyForm);
      setLinkSearch('');
      await loadData();
    } catch (error) {
      toast.error(error.message || `Unable to save ${config.singular.toLowerCase()}.`);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!isAdmin || !deletingItem) return;
    setDeleting(true);
    try {
      const targetId = deletingItem[config.idField];
      if (isWarehouse) {
        await supplyChainService.deleteWarehouse(targetId);
      } else {
        await supplyChainService.deleteDistributor(targetId);
      }
      toast.success(`${config.singular} deleted.`);
      if (viewingItem?.[config.idField] === targetId) {
        setViewingItem(null);
      }
      setDeletingItem(null);
      await loadData();
    } catch (error) {
      toast.error(error.message || `Unable to delete ${config.singular.toLowerCase()}.`);
    } finally {
      setDeleting(false);
    }
  };

  if (!isAdmin) {
    return (
      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
          Only administrators can manage {config.plural.toLowerCase()}.
        </p>
      </main>
    );
  }

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 lg:p-8 scrollbar-thin">
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-400">
          <span>Admin</span>
          <span>&gt;</span>
          <span className="text-slate-700">{config.plural}</span>
        </div>

        <PageHeader
          title={config.plural}
          subtitle={loading ? 'Loading...' : `${items.length} ${config.plural.toLowerCase()} in your organization`}
          actions={
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={loadData} disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-white/25 disabled:opacity-60">
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
              </button>
              <button type="button" onClick={openCreateModal}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#0D9488] shadow-sm hover:bg-white/90">
                <Plus className="h-4 w-4" /> Add {config.singular}
              </button>
            </div>
          }
        />

        <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs font-semibold text-slate-500">
            {loading ? 'Loading...' : `${filteredItems.length} of ${items.length} ${config.plural.toLowerCase()}`}
          </p>
          <div className="relative sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={`Search ${config.plural.toLowerCase()}`}
              className={`${inputClass} pl-9`}
            />
          </div>
        </div>

        {pageError && (
          <div role="alert" className="mb-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{pageError}</span>
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-[#0D9488] border-t-transparent" />
            <p className="text-sm font-semibold text-slate-500">Loading {config.plural.toLowerCase()}...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <Icon className="mx-auto mb-3 h-8 w-8 text-slate-300" />
            <p className="text-base font-bold text-slate-800">No {config.plural.toLowerCase()} found</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3">{config.singular} ID</th>
                    <th className="px-5 py-3">Name</th>
                    <th className="px-5 py-3">Address</th>
                    <th className="px-5 py-3">State</th>
                    <th className="px-5 py-3">City</th>
                    <th className="px-5 py-3">{config.linkLabel}</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredItems.map((item) => {
                    const codeValue = item[config.idField];
                    const nameValue = item[config.nameField];
                    const links = Array.isArray(item[config.linkField]) ? item[config.linkField] : [];

                    return (
                      <tr key={item.id || codeValue} className="align-top hover:bg-slate-50/70">
                        <td className="px-5 py-4 font-mono text-xs font-bold text-slate-800">{codeValue}</td>
                        <td className="px-5 py-4 font-semibold text-slate-800">{nameValue}</td>
                        <td className="px-5 py-4 text-slate-600 max-w-xs">{item.address || '—'}</td>
                        <td className="px-5 py-4 text-slate-600">{item.state || '—'}</td>
                        <td className="px-5 py-4 text-slate-600">{item.city || '—'}</td>
                        <td className="px-5 py-4">
                          {links.length === 0 ? (
                            <span className="text-slate-400">—</span>
                          ) : (
                            <div className="flex flex-wrap gap-1">
                              {links.slice(0, 2).map((code) => (
                                <span
                                  key={code}
                                  className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700"
                                >
                                  {formatLinkLabel(code)}
                                </span>
                              ))}
                              {links.length > 2 && (
                                <button
                                  type="button"
                                  onClick={() => setViewingItem(item)}
                                  className="rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-700 hover:bg-teal-100"
                                >
                                  +{links.length - 2} more
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewingItem(item)}
                              title={`View ${config.singular}`}
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              title={`Edit ${config.singular}`}
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-teal-50 hover:text-[#0D9488]"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingItem(item)}
                              title={`Delete ${config.singular}`}
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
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

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4 backdrop-blur-xs">
          <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h2 className="text-lg font-extrabold text-slate-900">
                {editingItem ? `Edit ${config.singular}` : `Add ${config.singular}`}
              </h2>
              <button
                type="button"
                onClick={closeForm}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto p-5 scrollbar-thin">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-xs font-bold text-slate-700">
                  {config.singular} ID *
                  <input
                    required
                    readOnly={Boolean(editingItem)}
                    minLength={2}
                    maxLength={30}
                    pattern="[A-Za-z0-9][A-Za-z0-9_-]{1,29}"
                    value={form.code}
                    onChange={(event) => setForm((prev) => ({ ...prev, code: event.target.value.toUpperCase() }))}
                    placeholder={config.idPlaceholder}
                    className={`${inputClass} uppercase ${editingItem ? 'bg-slate-100 text-slate-500' : ''}`}
                  />
                </label>

                <label className="space-y-1.5 text-xs font-bold text-slate-700">
                  {config.singular} Name *
                  <input
                    required
                    maxLength={100}
                    value={form.name}
                    onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                    placeholder={config.namePlaceholder}
                    className={inputClass}
                  />
                </label>
              </div>

              <label className="block space-y-1.5 text-xs font-bold text-slate-700">
                Address
                <textarea
                  rows={2}
                  maxLength={300}
                  value={form.address}
                  onChange={(event) => setForm((prev) => ({ ...prev, address: event.target.value }))}
                  placeholder="Optional address"
                  className={`${inputClass} resize-y`}
                />
              </label>

              <label className="block space-y-1.5 text-xs font-bold text-slate-700">
                Territory
                <select
                  value={form.territoryId}
                  onChange={(event) => setForm((prev) => ({ ...prev, territoryId: event.target.value, state: '', city: '' }))}
                  className={`${inputClass} cursor-pointer`}
                >
                  <option value="">Select Territory</option>
                  {territories.map((t) => (
                    <option key={t.territoryId} value={t.territoryId}>{t.territoryName} ({t.territoryId})</option>
                  ))}
                </select>
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-xs font-bold text-slate-700">
                  State
                  <select
                    value={form.state}
                    onChange={(event) => setForm((prev) => ({ ...prev, state: event.target.value, city: '' }))}
                    className={`${inputClass} cursor-pointer`}
                    disabled={!form.territoryId}
                  >
                    <option value="">{form.territoryId ? 'Select State' : 'Select territory first'}</option>
                    {territoryStates.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1.5 text-xs font-bold text-slate-700">
                  City
                  <select
                    value={form.city}
                    onChange={(event) => setForm((prev) => ({ ...prev, city: event.target.value }))}
                    className={`${inputClass} cursor-pointer`}
                    disabled={!form.state}
                  >
                    <option value="">{form.state ? 'Select City' : 'Select state first'}</option>
                    {territoryCities.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </label>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    {config.linkLabel} ({form.links.length} selected)
                  </span>
                  {form.links.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, links: [] }))}
                      className="text-xs font-bold text-[#0D9488] hover:underline"
                    >
                      Clear selection
                    </button>
                  )}
                </div>
                <input
                  type="search"
                  value={linkSearch}
                  onChange={(event) => setLinkSearch(event.target.value)}
                  placeholder={`Search ${isWarehouse ? 'distributors' : 'outlets'}`}
                  className={`${inputClass} mb-2`}
                />
                {!isWarehouse && !editingItem && (
                  <p className="mb-2 text-xs text-slate-500">
                    {filterTerritoryId
                      ? `Showing outlets in: ${[selectedTerritory?.territoryName || filterTerritoryId, form.state, form.city].filter(Boolean).join(' › ')}`
                      : 'Select territory, state and city above to filter outlets.'}
                  </p>
                )}
                {filteredLinkOptions.length === 0 ? (
                  <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">
                    {`No ${isWarehouse ? 'distributors' : 'outlets'}${filterTerritoryId ? ' found for this selection' : ''}.`}
                  </p>
                ) : (
                  <div className="grid max-h-48 gap-2 overflow-y-auto rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
                    {filteredLinkOptions.map((option) => (
                      <label
                        key={option.value}
                        className="flex cursor-pointer items-start gap-2 rounded-lg p-2 text-xs hover:bg-slate-50"
                      >
                        <input
                          type="checkbox"
                          checked={form.links.includes(option.value)}
                          onChange={() => toggleLinkValue(option.value)}
                          className="mt-0.5 accent-[#0D9488]"
                        />
                        <span className="min-w-0">
                          <span className="block truncate font-semibold text-slate-800">{option.title}</span>
                          {option.subtitle && (
                            <span className="block truncate text-slate-500">{option.subtitle}</span>
                          )}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#0D9488] px-5 py-2 text-sm font-bold text-white hover:bg-[#0F766E] disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingItem ? 'Save changes' : `Create ${config.singular}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <p className="font-mono text-xs font-bold uppercase text-teal-700">
                  {viewingItem[config.idField]}
                </p>
                <h2 className="mt-1 text-lg font-extrabold text-slate-900">{viewingItem[config.nameField]}</h2>
              </div>
              <button
                type="button"
                onClick={() => setViewingItem(null)}
                aria-label="Close details"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 overflow-y-auto p-6 text-sm">
              <div>
                <p className="text-xs font-bold uppercase text-slate-400">Address</p>
                <p className="mt-1 text-sm text-slate-700">{viewingItem.address || '—'}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-bold uppercase text-slate-400">State</p>
                  <p className="mt-1 text-sm text-slate-700">{viewingItem.state || '—'}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-slate-400">City</p>
                  <p className="mt-1 text-sm text-slate-700">{viewingItem.city || '—'}</p>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-400">{config.linkLabel}</p>
                {Array.isArray(viewingItem[config.linkField]) && viewingItem[config.linkField].length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {viewingItem[config.linkField].map((code) => (
                      <span
                        key={code}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700"
                      >
                        {formatLinkLabel(code)}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1 text-xs text-slate-500">{config.emptyLinksText}</p>
                )}
              </div>

              {isWarehouse && (viewingItem.createdBy || viewingItem.updatedBy) && (
                <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs">
                  <div>
                    <p className="font-bold uppercase text-slate-400">Created By</p>
                    <p className="mt-1 font-semibold text-slate-700">{viewingItem.createdBy || '—'}</p>
                  </div>
                  <div>
                    <p className="font-bold uppercase text-slate-400">Updated By</p>
                    <p className="mt-1 font-semibold text-slate-700">{viewingItem.updatedBy || '—'}</p>
                  </div>
                </div>
              )}
            </div>
            <div className="flex justify-end border-t border-slate-100 px-6 py-4">
              <button
                type="button"
                onClick={() => setViewingItem(null)}
                className="rounded-xl bg-slate-800 px-4 py-2 text-sm font-bold text-white hover:bg-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {deletingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2 className="text-lg font-extrabold text-slate-900">Delete {config.singular.toLowerCase()}?</h2>
            <p className="mt-2 text-sm text-slate-600">
              Delete <strong>{deletingItem[config.nameField]}</strong> ({deletingItem[config.idField]})?
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                disabled={deleting}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-bold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
