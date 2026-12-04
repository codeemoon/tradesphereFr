import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  Box,
  Edit2,
  FolderTree,
  Plus,
  RefreshCw,
  Search,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { productMasterService } from '../../services/productMasterService';

const entityConfigs = {
  BRAND: {
    singular: 'Brand',
    plural: 'Brands',
    icon: Tag,
    hasCode: true,
    codePlaceholder: 'e.g. BRD-BN',
    namePlaceholder: 'e.g. BN Agritech',
  },
  CATEGORY: {
    singular: 'Category',
    plural: 'Categories',
    icon: FolderTree,
    hasCode: true,
    codePlaceholder: 'e.g. CAT-FERT',
    namePlaceholder: 'e.g. Fertilizers',
  },
  PACKAGING: {
    singular: 'Packaging',
    plural: 'Packaging',
    icon: Box,
    hasCode: false,
    codePlaceholder: '',
    namePlaceholder: 'e.g. Bottle',
  },
};

const statusBadgeStyles = {
  ACTIVE: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  INACTIVE: 'border-slate-200 bg-slate-100 text-slate-600',
};

const codePattern = /^[A-Za-z0-9][A-Za-z0-9_-]{1,29}$/;
const inputClass = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20';
const emptyForm = { code: '', name: '', status: 'ACTIVE' };

export default function ProductMastersPage({ entity = 'BRAND' }) {
  const config = entityConfigs[entity] || entityConfigs.BRAND;
  const Icon = config.icon;

  const { user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const canManage = ['ADMIN', 'NATIONAL_HEAD'].includes(currentUser?.role);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [search, setSearch] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [deletingItem, setDeletingItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setPageError('');
    try {
      const data = entity === 'BRAND'
        ? await productMasterService.getBrands()
        : entity === 'CATEGORY'
          ? await productMasterService.getCategories()
          : await productMasterService.getPackagings();

      if (!Array.isArray(data)) {
        throw new Error(`Backend returned an unexpected ${config.plural.toLowerCase()} response.`);
      }
      setItems(data);
    } catch (error) {
      setItems([]);
      setPageError(error.message || `Unable to load ${config.plural.toLowerCase()}.`);
    } finally {
      setLoading(false);
    }
  }, [entity, config.plural]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadItems();
  }, [loadItems]);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return items;

    return items.filter((item) => {
      const fields = entity === 'BRAND'
        ? [item.brandId, item.brandName, item.status]
        : entity === 'CATEGORY'
          ? [item.categoryId, item.name, item.status]
          : [item.name, item.createdBy];
      return fields.some((value) => value?.toLowerCase().includes(query));
    });
  }, [items, search, entity]);

  const openCreateModal = () => {
    if (!canManage) return;
    setEditingItem(null);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEditModal = (item) => {
    if (!canManage || !item) return;
    setEditingItem(item);
    if (entity === 'BRAND') {
      setForm({ code: item.brandId || '', name: item.brandName || '', status: item.status || 'ACTIVE' });
    } else if (entity === 'CATEGORY') {
      setForm({ code: item.categoryId || '', name: item.name || '', status: item.status || 'ACTIVE' });
    } else {
      setForm({ code: '', name: item.name || '', status: 'ACTIVE' });
    }
    setFormOpen(true);
  };

  const closeForm = () => {
    if (saving) return;
    setFormOpen(false);
    setEditingItem(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canManage) return;

    const trimmedName = form.name.trim();
    const trimmedCode = form.code.trim().toUpperCase();

    if (!trimmedName) {
      toast.error(`${config.singular} name is required.`);
      return;
    }

    if (config.hasCode && !editingItem && !codePattern.test(trimmedCode)) {
      toast.error(`${config.singular} ID must be 2 to 30 characters using letters, digits, _ or -.`);
      return;
    }

    setSaving(true);
    try {
      if (entity === 'BRAND') {
        if (editingItem) {
          await productMasterService.updateBrand(editingItem.brandId, {
            brandId: editingItem.brandId,
            brandName: trimmedName,
            status: form.status,
          });
          toast.success('Brand updated.');
        } else {
          await productMasterService.createBrand({
            brandId: trimmedCode,
            brandName: trimmedName,
            status: form.status,
          });
          toast.success('Brand created.');
        }
      } else if (entity === 'CATEGORY') {
        if (editingItem) {
          await productMasterService.updateCategory(editingItem.categoryId, {
            categoryId: editingItem.categoryId,
            name: trimmedName,
            status: form.status,
          });
          toast.success('Category updated.');
        } else {
          await productMasterService.createCategory({
            categoryId: trimmedCode,
            name: trimmedName,
            status: form.status,
          });
          toast.success('Category created.');
        }
      } else if (editingItem) {
        await productMasterService.updatePackaging(editingItem.id, { name: trimmedName });
        toast.success('Packaging updated.');
      } else {
        await productMasterService.createPackaging({ name: trimmedName });
        toast.success('Packaging created.');
      }

      setFormOpen(false);
      setEditingItem(null);
      setForm(emptyForm);
      await loadItems();
    } catch (error) {
      toast.error(error.message || `Unable to save ${config.singular.toLowerCase()}.`);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!canManage || !deletingItem) return;
    setDeleting(true);
    try {
      if (entity === 'BRAND') {
        await productMasterService.deleteBrand(deletingItem.brandId);
      } else if (entity === 'CATEGORY') {
        await productMasterService.deleteCategory(deletingItem.categoryId);
      } else {
        await productMasterService.deletePackaging(deletingItem.id);
      }
      toast.success(`${config.singular} deleted.`);
      setDeletingItem(null);
      await loadItems();
    } catch (error) {
      toast.error(error.message || `Unable to delete ${config.singular.toLowerCase()}.`);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 lg:p-8 scrollbar-thin">
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-400">
          <span>Products</span>
          <span>&gt;</span>
          <span className="text-slate-700">{config.plural}</span>
        </div>

        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-[#0D9488]">
              <Icon className="h-5 w-5" />
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-slate-900">
              {config.plural}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={loadItems}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            {canManage && (
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#0F766E]"
              >
                <Plus className="h-4 w-4" />
                Add {config.singular}
              </button>
            )}
          </div>
        </div>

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
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  <tr>
                    {config.hasCode && <th className="px-5 py-3">{config.singular} ID</th>}
                    <th className="px-5 py-3">{config.singular} Name</th>
                    {config.hasCode ? (
                      <th className="px-5 py-3">Status</th>
                    ) : (
                      <th className="px-5 py-3">Created By</th>
                    )}
                    {canManage && <th className="px-5 py-3 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredItems.map((item) => {
                    const rowKey = item.id || item.brandId || item.categoryId || item.name;
                    const codeValue = entity === 'BRAND' ? item.brandId : item.categoryId;
                    const nameValue = entity === 'BRAND' ? item.brandName : item.name;

                    return (
                      <tr key={rowKey} className="hover:bg-slate-50/70">
                        {config.hasCode && (
                          <td className="px-5 py-4 font-mono text-xs font-bold text-slate-800">{codeValue}</td>
                        )}
                        <td className="px-5 py-4 font-semibold text-slate-800">{nameValue}</td>
                        {config.hasCode ? (
                          <td className="px-5 py-4">
                            <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                              statusBadgeStyles[item.status] || statusBadgeStyles.INACTIVE
                            }`}>
                              {item.status || 'UNKNOWN'}
                            </span>
                          </td>
                        ) : (
                          <td className="px-5 py-4 text-slate-500">{item.createdBy || '—'}</td>
                        )}
                        {canManage && (
                          <td className="px-5 py-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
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
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {formOpen && canManage && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4 backdrop-blur-xs">
          <div className="w-full max-w-md overflow-hidden rounded-t-2xl sm:rounded-2xl border border-slate-200 bg-white shadow-xl">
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
            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              {config.hasCode && (
                <label className="block space-y-1.5 text-xs font-bold text-slate-700">
                  {config.singular} ID *
                  <input
                    required
                    readOnly={Boolean(editingItem)}
                    minLength={2}
                    maxLength={30}
                    pattern="[A-Za-z0-9][A-Za-z0-9_-]{1,29}"
                    value={form.code}
                    onChange={(event) => setForm((prev) => ({ ...prev, code: event.target.value.toUpperCase() }))}
                    placeholder={config.codePlaceholder}
                    className={`${inputClass} uppercase ${editingItem ? 'bg-slate-100 text-slate-500' : ''}`}
                  />
                </label>
              )}

              <label className="block space-y-1.5 text-xs font-bold text-slate-700">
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

              {config.hasCode && (
                <label className="block space-y-1.5 text-xs font-bold text-slate-700">
                  Status *
                  <select
                    required
                    value={form.status}
                    onChange={(event) => setForm((prev) => ({ ...prev, status: event.target.value }))}
                    className={inputClass}
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                  </select>
                </label>
              )}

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

      {deletingItem && canManage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2 className="text-lg font-extrabold text-slate-900">Delete {config.singular.toLowerCase()}?</h2>
            <p className="mt-2 text-sm text-slate-600">
              Delete <strong>{entity === 'BRAND' ? deletingItem.brandName : deletingItem.name}</strong>?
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
