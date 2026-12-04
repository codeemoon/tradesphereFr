import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  CalendarDays,
  Eye,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { schemeService } from '../../services/schemeService';
import { productService } from '../../services/productService';
import { useGsapReveal } from '../../hooks/useGsapReveal';

const schemeTypes = [
  'DISCOUNT',
  'BUY_X_GET_Y',
  'QUANTITY_DISCOUNT',
  'FREE_PRODUCT',
  'SPECIAL_PRICE',
];

const schemeStatuses = ['ACTIVE', 'INACTIVE', 'EXPIRED'];

const statusTabs = [
  { id: 'ALL', label: 'All' },
  { id: 'LIVE', label: 'Active Now' },
  { id: 'ACTIVE', label: 'Active' },
  { id: 'INACTIVE', label: 'Inactive' },
  { id: 'EXPIRED', label: 'Expired' },
];

const statusBadgeStyles = {
  ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  INACTIVE: 'bg-slate-100 text-slate-600 border-slate-200',
  EXPIRED: 'bg-rose-50 text-rose-700 border-rose-200',
};

const emptyForm = {
  schemeCode: '',
  schemeName: '',
  description: '',
  schemeType: 'DISCOUNT',
  startDate: '',
  endDate: '',
  productIds: [],
  status: 'ACTIVE',
};

const inputClass = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100 disabled:bg-slate-50';

const formatEnumLabel = (value) => (
  (value || '').replaceAll('_', ' ')
);

const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  const parsed = new Date(`${dateValue}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return String(dateValue);
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
  }).format(parsed);
};

const isMongoObjectId = (value) => (
  typeof value === 'string' && /^[a-f\d]{24}$/i.test(value.trim())
);

export default function SchemesPage() {
  const { user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const isAdmin = currentUser?.role === 'ADMIN';

  const [schemes, setSchemes] = useState([]);
  const [liveSchemeIds, setLiveSchemeIds] = useState(() => new Set());
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');

  const [search, setSearch] = useState('');
  const [statusTab, setStatusTab] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingSchemeId, setEditingSchemeId] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [productSearch, setProductSearch] = useState('');
  const [saving, setSaving] = useState(false);

  const [viewingScheme, setViewingScheme] = useState(null);
  const [deletingScheme, setDeletingScheme] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setPageError('');

    const [allResult, activeResult, productResult] = await Promise.allSettled([
      schemeService.getAllSchemes(),
      schemeService.getActiveSchemes(),
      productService.getAllProducts(),
    ]);

    if (allResult.status === 'fulfilled' && Array.isArray(allResult.value)) {
      setSchemes(allResult.value);
    } else if (activeResult.status === 'fulfilled' && Array.isArray(activeResult.value)) {
      setSchemes(activeResult.value);
    } else {
      setSchemes([]);
      setPageError(
        allResult.status === 'rejected'
          ? allResult.reason?.message || 'Unable to load schemes.'
          : 'Backend returned an unexpected scheme response.',
      );
    }

    if (activeResult.status === 'fulfilled' && Array.isArray(activeResult.value)) {
      setLiveSchemeIds(new Set(activeResult.value.map((item) => item.id).filter(Boolean)));
    } else {
      setLiveSchemeIds(new Set());
    }

    if (productResult.status === 'fulfilled' && Array.isArray(productResult.value)) {
      setProducts(productResult.value);
    } else {
      setProducts([]);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  const productLookup = useMemo(() => {
    const map = new Map();
    products.forEach((product) => {
      if (product?.id) map.set(product.id, product);
      if (product?.skuCode) map.set(product.skuCode, product);
    });
    return map;
  }, [products]);

  const selectableProducts = useMemo(() => {
    const query = productSearch.trim().toLowerCase();
    return products
      .filter((product) => product?.id && (product.status === 'ACTIVE' || form.productIds.includes(product.id)))
      .filter((product) => {
        if (!query) return true;
        return [product.name, product.skuCode, product.brand, product.category]
          .some((value) => value?.toLowerCase().includes(query));
      });
  }, [products, productSearch, form.productIds]);

  const resolveProductLabel = useCallback((reference) => {
    const product = productLookup.get(reference);
    if (product) {
      return product.skuCode ? `${product.name} (${product.skuCode})` : product.name;
    }
    if (isMongoObjectId(reference)) return 'Linked product';
    return reference;
  }, [productLookup]);

  const filteredSchemes = useMemo(() => {
    const query = search.trim().toLowerCase();
    return schemes.filter((scheme) => {
      if (statusTab === 'LIVE' && !liveSchemeIds.has(scheme.id)) return false;
      if (['ACTIVE', 'INACTIVE', 'EXPIRED'].includes(statusTab) && scheme.status !== statusTab) {
        return false;
      }
      if (typeFilter && scheme.schemeType !== typeFilter) return false;
      if (!query) return true;

      const productNames = Array.isArray(scheme.productIds)
        ? scheme.productIds.map((ref) => resolveProductLabel(ref))
        : [];

      return [
        scheme.schemeCode,
        scheme.schemeName,
        scheme.description,
        scheme.schemeType,
        ...productNames,
      ].some((value) => value?.toLowerCase().includes(query));
    });
  }, [schemes, search, statusTab, typeFilter, liveSchemeIds, resolveProductLabel]);

  const cardsRef = useGsapReveal(filteredSchemes);

  const openCreateForm = () => {
    if (!isAdmin) return;
    setEditingSchemeId('');
    setForm(emptyForm);
    setProductSearch('');
    setFormOpen(true);
  };

  const openEditForm = (scheme) => {
    if (!isAdmin || !scheme) return;
    const normalizedProductIds = Array.isArray(scheme.productIds)
      ? scheme.productIds.map((ref) => productLookup.get(ref)?.id || ref).filter(Boolean)
      : [];

    setEditingSchemeId(scheme.id);
    setForm({
      schemeCode: scheme.schemeCode || '',
      schemeName: scheme.schemeName || '',
      description: scheme.description || '',
      schemeType: scheme.schemeType || 'DISCOUNT',
      startDate: scheme.startDate || '',
      endDate: scheme.endDate || '',
      productIds: [...new Set(normalizedProductIds)],
      status: scheme.status || 'ACTIVE',
    });
    setProductSearch('');
    setFormOpen(true);
  };

  const closeForm = () => {
    if (saving) return;
    setFormOpen(false);
    setEditingSchemeId('');
    setForm(emptyForm);
    setProductSearch('');
  };

  const toggleProductId = (productId) => {
    setForm((prev) => {
      const exists = prev.productIds.includes(productId);
      return {
        ...prev,
        productIds: exists
          ? prev.productIds.filter((id) => id !== productId)
          : [...prev.productIds, productId],
      };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!isAdmin) return;

    const trimmedCode = form.schemeCode.trim();
    const trimmedName = form.schemeName.trim();
    if (!trimmedCode || !trimmedName) {
      toast.error('Scheme code and scheme name are required.');
      return;
    }
    if (!form.startDate || !form.endDate) {
      toast.error('Start date and end date are required.');
      return;
    }
    if (form.endDate < form.startDate) {
      toast.error('End date cannot be before start date.');
      return;
    }

    const payload = {
      schemeCode: trimmedCode,
      schemeName: trimmedName,
      description: form.description.trim(),
      schemeType: form.schemeType,
      startDate: form.startDate,
      endDate: form.endDate,
      productIds: form.productIds,
      status: form.status,
    };

    setSaving(true);
    try {
      if (editingSchemeId) {
        await schemeService.updateScheme(editingSchemeId, payload);
        toast.success('Scheme updated successfully.');
      } else {
        await schemeService.createScheme(payload);
        toast.success('Scheme created successfully.');
      }
      setFormOpen(false);
      setEditingSchemeId('');
      setForm(emptyForm);
      setProductSearch('');
      await loadData();
    } catch (error) {
      toast.error(error.message || 'Unable to save scheme.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!isAdmin || !deletingScheme?.id) return;
    setDeleting(true);
    try {
      await schemeService.deleteScheme(deletingScheme.id);
      toast.success('Scheme deleted successfully.');
      setDeletingScheme(null);
      if (viewingScheme?.id === deletingScheme.id) {
        setViewingScheme(null);
      }
      await loadData();
    } catch (error) {
      toast.error(error.message || 'Unable to delete scheme.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 lg:p-8 scrollbar-thin">
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-4 sm:mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1 text-xs font-semibold text-slate-400">Catalogue & promotions</p>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-slate-900">
              Schemes
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={openCreateForm}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#0F766E]"
              >
                <Plus className="h-4 w-4" />
                New scheme
              </button>
            )}
          </div>
        </div>

        <div className="mb-4 sm:mb-6 grid grid-cols-3 gap-2 sm:gap-3">
          <div className="rounded-xl sm:rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 shadow-sm">
            <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wide text-slate-400">Total</p>
            <p className="mt-1 sm:mt-2 text-lg sm:text-2xl font-extrabold text-slate-900">{loading ? '—' : schemes.length}</p>
          </div>
          <div className="rounded-xl sm:rounded-2xl border border-teal-100 bg-gradient-to-r from-teal-50 to-white p-3 sm:p-4 shadow-sm">
            <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wide text-teal-700">Active</p>
            <p className="mt-1 sm:mt-2 text-lg sm:text-2xl font-extrabold text-slate-900">{loading ? '—' : liveSchemeIds.size}</p>
          </div>
          <div className="rounded-xl sm:rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 shadow-sm">
            <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wide text-slate-400">Inactive</p>
            <p className="mt-1 sm:mt-2 text-lg sm:text-2xl font-extrabold text-slate-900">
              {loading ? '—' : schemes.filter((item) => item.status !== 'ACTIVE').length}
            </p>
          </div>
        </div>

        <div className="mb-4 sm:mb-5 flex flex-col gap-3 rounded-xl sm:rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {statusTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusTab(tab.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  statusTab === tab.id
                    ? 'bg-[#0D9488] text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search code, name or product"
                className={`${inputClass} pl-9`}
              />
            </div>
            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              className={`${inputClass} sm:w-48`}
            >
              <option value="">All scheme types</option>
              {schemeTypes.map((type) => (
                <option key={type} value={type}>{formatEnumLabel(type)}</option>
              ))}
            </select>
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
            <p className="text-sm font-semibold text-slate-500">Loading schemes...</p>
          </div>
        ) : filteredSchemes.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <Tag className="mx-auto mb-3 h-8 w-8 text-slate-300" />
            <h2 className="text-base font-bold text-slate-800">No schemes found</h2>
            <p className="mt-1 text-sm text-slate-500">
              {schemes.length === 0
                ? isAdmin
                  ? 'Create your first promotional scheme using the New scheme button.'
                  : 'No schemes have been published yet.'
                : 'Try adjusting your search or filter selection.'}
            </p>
          </div>
        ) : (
          <div ref={cardsRef} className="grid gap-3 sm:gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredSchemes.map((scheme) => {
              const isLiveToday = liveSchemeIds.has(scheme.id);
              const badgeStyle = statusBadgeStyles[scheme.status] || statusBadgeStyles.INACTIVE;
              const linkedProducts = Array.isArray(scheme.productIds) ? scheme.productIds : [];

              return (
                <article
                  key={scheme.id || scheme.schemeCode}
                  className="gsap-card flex flex-col justify-between rounded-xl sm:rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm transition hover:border-teal-200 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                          {scheme.schemeCode}
                        </p>
                        <h2 className="mt-1 truncate text-lg font-extrabold text-slate-900">
                          {scheme.schemeName}
                        </h2>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badgeStyle}`}>
                          {scheme.status || 'UNKNOWN'}
                        </span>
                        {isLiveToday && (
                          <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-700">
                            LIVE TODAY
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="mt-2 inline-flex rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700">
                      {formatEnumLabel(scheme.schemeType)}
                    </p>

                    {scheme.description && (
                      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {scheme.description}
                      </p>
                    )}

                    <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
                      <p className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4 shrink-0 text-[#0D9488]" />
                        <span>{formatDate(scheme.startDate)} – {formatDate(scheme.endDate)}</span>
                      </p>
                      <div className="flex items-start gap-2">
                        <Package className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" />
                        {linkedProducts.length === 0 ? (
                          <span className="text-slate-500">All / unspecified products</span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {linkedProducts.slice(0, 3).map((ref) => (
                              <span key={ref} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                                {resolveProductLabel(ref)}
                              </span>
                            ))}
                            {linkedProducts.length > 3 && (
                              <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-700">
                                +{linkedProducts.length - 3} more
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => setViewingScheme(scheme)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </button>
                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditForm(scheme)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingScheme(scheme)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {formOpen && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4 backdrop-blur-xs">
          <div className="flex max-h-[95vh] sm:max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 sm:px-6 py-3 sm:py-4">
              <h2 className="text-lg font-extrabold text-slate-900">
                {editingSchemeId ? 'Edit scheme' : 'Create new scheme'}
              </h2>
              <button
                type="button"
                onClick={closeForm}
                aria-label="Close scheme modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6 scrollbar-thin">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-xs font-bold text-slate-700">
                  Scheme code *
                  <input
                    required
                    value={form.schemeCode}
                    onChange={(event) => setForm((prev) => ({ ...prev, schemeCode: event.target.value.toUpperCase() }))}
                    placeholder="e.g. SCH-SUMMER-10"
                    className={`${inputClass} mt-1.5 uppercase`}
                  />
                </label>
                <label className="text-xs font-bold text-slate-700">
                  Scheme name *
                  <input
                    required
                    value={form.schemeName}
                    onChange={(event) => setForm((prev) => ({ ...prev, schemeName: event.target.value }))}
                    placeholder="e.g. Summer Bulk Offer"
                    className={`${inputClass} mt-1.5`}
                  />
                </label>
                <label className="text-xs font-bold text-slate-700">
                  Scheme type *
                  <select
                    required
                    value={form.schemeType}
                    onChange={(event) => setForm((prev) => ({ ...prev, schemeType: event.target.value }))}
                    className={`${inputClass} mt-1.5`}
                  >
                    {schemeTypes.map((type) => (
                      <option key={type} value={type}>{formatEnumLabel(type)}</option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-bold text-slate-700">
                  Status *
                  <select
                    required
                    value={form.status}
                    onChange={(event) => setForm((prev) => ({ ...prev, status: event.target.value }))}
                    className={`${inputClass} mt-1.5`}
                  >
                    {schemeStatuses.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-bold text-slate-700">
                  Start date *
                  <input
                    type="date"
                    required
                    value={form.startDate}
                    onChange={(event) => setForm((prev) => ({ ...prev, startDate: event.target.value }))}
                    className={`${inputClass} mt-1.5`}
                  />
                </label>
                <label className="text-xs font-bold text-slate-700">
                  End date *
                  <input
                    type="date"
                    required
                    min={form.startDate || undefined}
                    value={form.endDate}
                    onChange={(event) => setForm((prev) => ({ ...prev, endDate: event.target.value }))}
                    className={`${inputClass} mt-1.5`}
                  />
                </label>
              </div>

              <label className="block text-xs font-bold text-slate-700">
                Description
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
                  placeholder="Optional details about scheme terms or benefits"
                  className={`${inputClass} mt-1.5`}
                />
              </label>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    Applicable products ({form.productIds.length} selected)
                  </span>
                  {form.productIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, productIds: [] }))}
                      className="text-xs font-bold text-teal-700 hover:underline"
                    >
                      Clear selection
                    </button>
                  )}
                </div>
                <input
                  type="search"
                  value={productSearch}
                  onChange={(event) => setProductSearch(event.target.value)}
                  placeholder="Search products by name, SKU, brand or category"
                  className={`${inputClass} mb-2`}
                />
                {products.length === 0 ? (
                  <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">
                    No products available to attach.
                  </p>
                ) : selectableProducts.length === 0 ? (
                  <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">
                    No products match your search.
                  </p>
                ) : (
                  <div className="grid max-h-48 gap-2 overflow-y-auto rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
                    {selectableProducts.map((product) => (
                      <label
                        key={product.id}
                        className="flex cursor-pointer items-start gap-2 rounded-lg p-2 text-xs hover:bg-slate-50"
                      >
                        <input
                          type="checkbox"
                          checked={form.productIds.includes(product.id)}
                          onChange={() => toggleProductId(product.id)}
                          className="mt-0.5 accent-[#0D9488]"
                        />
                        <span className="min-w-0">
                          <span className="block truncate font-semibold text-slate-800">{product.name}</span>
                          <span className="block text-slate-500">
                            {[product.skuCode, product.brand].filter(Boolean).join(' · ')}
                          </span>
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
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0F766E] disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingSchemeId ? 'Save changes' : 'Create scheme'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewingScheme && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4 backdrop-blur-xs">
          <div className="flex max-h-[90vh] sm:max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 px-4 sm:px-6 py-3 sm:py-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                  {viewingScheme.schemeCode}
                </p>
                <h2 className="mt-1 text-lg font-extrabold text-slate-900">{viewingScheme.schemeName}</h2>
              </div>
              <button
                type="button"
                onClick={() => setViewingScheme(null)}
                aria-label="Close scheme details"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 overflow-y-auto p-4 sm:p-6 text-sm scrollbar-thin">
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs">
                <div>
                  <p className="font-bold uppercase text-slate-400">Type</p>
                  <p className="mt-1 font-semibold text-slate-800">{formatEnumLabel(viewingScheme.schemeType)}</p>
                </div>
                <div>
                  <p className="font-bold uppercase text-slate-400">Status</p>
                  <p className="mt-1 font-semibold text-slate-800">{viewingScheme.status}</p>
                </div>
                <div>
                  <p className="font-bold uppercase text-slate-400">Start Date</p>
                  <p className="mt-1 font-semibold text-slate-800">{formatDate(viewingScheme.startDate)}</p>
                </div>
                <div>
                  <p className="font-bold uppercase text-slate-400">End Date</p>
                  <p className="mt-1 font-semibold text-slate-800">{formatDate(viewingScheme.endDate)}</p>
                </div>
              </div>

              {viewingScheme.description && (
                <div>
                  <p className="text-xs font-bold uppercase text-slate-400">Description</p>
                  <p className="mt-1 text-sm text-slate-700">{viewingScheme.description}</p>
                </div>
              )}

              <div>
                <p className="text-xs font-bold uppercase text-slate-400">Applicable Products</p>
                {Array.isArray(viewingScheme.productIds) && viewingScheme.productIds.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {viewingScheme.productIds.map((ref) => (
                      <span
                        key={ref}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700"
                      >
                        {resolveProductLabel(ref)}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1 text-xs text-slate-500">No specific products linked.</p>
                )}
              </div>
            </div>
            <div className="flex justify-end border-t border-slate-100 px-6 py-4">
              <button
                type="button"
                onClick={() => setViewingScheme(null)}
                className="rounded-xl bg-slate-800 px-4 py-2 text-sm font-bold text-white hover:bg-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {deletingScheme && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-t-2xl sm:rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xl">
            <h2 className="text-lg font-extrabold text-slate-900">Delete scheme?</h2>
            <p className="mt-2 text-sm text-slate-600">
              This will permanently remove <strong>{deletingScheme.schemeName}</strong> ({deletingScheme.schemeCode}).
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingScheme(null)}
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
                {deleting ? 'Deleting...' : 'Delete scheme'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
