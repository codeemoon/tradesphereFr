import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { ChevronLeft, ChevronRight, Edit3, LocateFixed, MapPin, Plus, RefreshCw, Save, Store, Trash2, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { beatService } from '../../services/beatService';
import { outletService } from '../../services/outletService';

const outletTypes = [
  'MODERN_TRADE',
  'GENERAL_STORE',
  'E_COMMERCE',
  'SUPER_STORE',
  'GROCERY',
  'KIRANA_STORE',
  'SUPER_MARKET',
  'DEPARTMENTAL_STORE',
  'KEY_ACCOUNT',
  'CONVENIENCE_STORE',
  'DISCOUNT_STORE',
  'SPECIALITY_STORE',
  'MALLS',
  'MEDICAL_STORE',
  'E_COMMERCE_E_TAILERS',
];
const outletGrades = ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D'];
const outletStatuses = ['ACTIVE', 'INACTIVE', 'BLOCKED', 'PENDING_APPROVAL'];
const inputClass = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20';
const OutletLocationMap = lazy(() => import('../../components/outlets/OutletLocationMap'));
const outletAccessRoles = ['ADMIN', 'PROMOTER', 'SALES_REPRESENTATIVE', 'SUPERVISOR', 'SALES_OFFICER'];
const pageSizeOptions = [100, 200, 350, 500];

const createClientOutletId = () => (
  globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`
);

const emptyForm = () => ({
  clientOutletId: createClientOutletId(),
  name: '',
  ownerName: '',
  phoneNumber: '',
  alternatePhoneNumber: '',
  email: '',
  externalCode: '',
  gstNumber: '',
  type: 'GENERAL_STORE',
  grade: '',
  territoryId: '',
  address: {
    address: '',
    area: '',
    city: '',
    state: '',
    pinCode: '',
    landmark: '',
  },
  location: {
    latitude: '',
    longitude: '',
  },
  ignoreDuplicateWarning: false,
});

const optionalValue = (value) => value.trim() || null;

export default function OutletManagementPage() {
  const { user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const canManageOutlets = outletAccessRoles.includes(currentUser?.role);
  const isAdmin = currentUser?.role === 'ADMIN';
  const [outlets, setOutlets] = useState([]);
  const [territories, setTerritories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fetchingLocation, setFetchingLocation] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [pageSize, setPageSize] = useState(100);
  const [currentPage, setCurrentPage] = useState(1);
  const [editOutlet, setEditOutlet] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [editSaving, setEditSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(null);
  const [statusPending, setStatusPending] = useState(null);
  const [statusRemark, setStatusRemark] = useState('');

  const loadData = useCallback(async () => {
    if (!canManageOutlets) return;

    setLoading(true);
    setError('');
    try {
      const [outletList, territoryList] = await Promise.all([
        isAdmin ? outletService.getAllOutlets() : outletService.getVisibleOutlets(),
        beatService.getTerritories(),
      ]);
      if (!Array.isArray(outletList) || !Array.isArray(territoryList)) {
        throw new Error('Backend returned an unexpected response while loading outlets.');
      }

      setOutlets(outletList);
      setTerritories(territoryList);
    } catch (requestError) {
      setError(requestError.message || 'Unable to load outlets.');
    } finally {
      setLoading(false);
    }
  }, [canManageOutlets, isAdmin]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  const selectedTerritory = territories.find((territory) => territory.territoryId === form.territoryId);
  const territoryStates = selectedTerritory?.states?.map((s) => s.state || s).filter(Boolean) || [];
  const stateOptions = territoryStates;
  const selectedTerritoryState = selectedTerritory?.states?.find((s) => (s.state || s) === form.address.state);
  const cityOptions = selectedTerritoryState?.cities?.filter(Boolean) || [];
  const filteredOutlets = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return outlets;
    return outlets.filter((outlet) => [
      outlet.outletCode,
      outlet.name,
      outlet.ownerName,
      outlet.phoneNumber,
      outlet.city,
      outlet.pinCode,
      outlet.territoryId,
    ].some((value) => value?.toLowerCase().includes(query)));
  }, [outlets, search]);

  const isSearching = search.trim().length > 0;
  const totalPages = isSearching ? 1 : Math.max(1, Math.ceil(filteredOutlets.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedOutlets = useMemo(() => {
    if (isSearching) return filteredOutlets;
    const start = (safePage - 1) * pageSize;
    return filteredOutlets.slice(start, start + pageSize);
  }, [filteredOutlets, safePage, pageSize, isSearching]);

  useEffect(() => { setCurrentPage(1); }, [search, pageSize]);

  const updateForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const updateAddress = (field, value) => {
    setForm((current) => ({
      ...current,
      address: { ...current.address, [field]: value },
    }));
  };

  const fetchCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Current location is not supported by this browser.');
      return;
    }

    setFetchingLocation(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setForm((current) => ({
          ...current,
          location: {
            latitude: coords.latitude.toFixed(6),
            longitude: coords.longitude.toFixed(6),
          },
        }));
        setFetchingLocation(false);
        toast.success('Current location added. Adjust the pin if the outlet is elsewhere.');
      },
      (locationError) => {
        const message = locationError.code === locationError.PERMISSION_DENIED
          ? 'Location permission was denied. Allow location access in your browser and try again.'
          : locationError.code === locationError.POSITION_UNAVAILABLE
            ? 'Your current location is unavailable. Try again or enter coordinates manually.'
            : 'Could not get your location in time. Try again or enter coordinates manually.';
        setFetchingLocation(false);
        toast.error(message);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  };

  const openForm = () => {
    if (!canManageOutlets) return;
    setForm(emptyForm());
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setForm(emptyForm());
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canManageOutlets) return;

    const payload = {
      clientOutletId: form.clientOutletId,
      name: form.name.trim(),
      ownerName: optionalValue(form.ownerName),
      phoneNumber: form.phoneNumber.trim(),
      alternatePhoneNumber: optionalValue(form.alternatePhoneNumber),
      email: optionalValue(form.email),
      externalCode: optionalValue(form.externalCode),
      gstNumber: optionalValue(form.gstNumber) || null,
      type: form.type,
      grade: form.grade || null,
      territoryId: form.territoryId,
      address: {
        address: form.address.address.trim(),
        area: optionalValue(form.address.area),
        city: form.address.city.trim(),
        state: form.address.state,
        pinCode: form.address.pinCode.trim(),
        landmark: optionalValue(form.address.landmark),
      },
      location: {
        latitude: Number(form.location.latitude),
        longitude: Number(form.location.longitude),
      },
      ignoreDuplicateWarning: form.ignoreDuplicateWarning,
    };

    setSaving(true);
    try {
      await outletService.createOutlet(payload);
      toast.success('Outlet added successfully. You can now assign it to a beat.');
      closeForm();
      await loadData();
    } catch (requestError) {
      toast.error(requestError.message || 'Unable to add outlet.');
    } finally {
      setSaving(false);
    }
  };

  const openEdit = async (outlet) => {
    try {
      const full = await outletService.getOutletById(outlet.id);
      setEditOutlet(full);
      setEditForm({
        name: full.name || '',
        ownerName: full.ownerName || '',
        phoneNumber: full.phoneNumber || '',
        alternatePhoneNumber: full.alternatePhoneNumber || '',
        email: full.email || '',
        gstNumber: full.gstNumber || '',
        type: full.type || 'GENERAL_STORE',
        grade: full.grade || '',
        territoryId: full.territoryId || '',
        address: {
          address: full.address?.address || '',
          area: full.address?.area || '',
          city: full.address?.city || '',
          state: full.address?.state || '',
          pinCode: full.address?.pinCode || '',
          landmark: full.address?.landmark || '',
        },
        location: {
          latitude: full.location?.latitude ?? '',
          longitude: full.location?.longitude ?? '',
        },
      });
    } catch (err) {
      toast.error(err.message || 'Unable to load outlet details.');
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editOutlet || !editForm) return;
    setEditSaving(true);
    try {
      const payload = {
        name: editForm.name.trim() || null,
        ownerName: editForm.ownerName.trim() || null,
        phoneNumber: editForm.phoneNumber.trim() || null,
        alternatePhoneNumber: editForm.alternatePhoneNumber.trim() || null,
        email: editForm.email.trim() || null,
        gstNumber: editForm.gstNumber.trim() || null,
        type: editForm.type || null,
        grade: editForm.grade || null,
        territoryId: editForm.territoryId || null,
        address: {
          address: editForm.address.address.trim(),
          area: editForm.address.area.trim() || null,
          city: editForm.address.city.trim(),
          state: editForm.address.state,
          pinCode: editForm.address.pinCode.trim(),
          landmark: editForm.address.landmark.trim() || null,
        },
        location: editForm.location.latitude !== '' && editForm.location.longitude !== ''
          ? { latitude: Number(editForm.location.latitude), longitude: Number(editForm.location.longitude) }
          : null,
      };
      await outletService.updateOutlet(editOutlet.id, payload);
      toast.success('Outlet updated successfully.');
      setEditOutlet(null);
      setEditForm(null);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Unable to update outlet.');
    } finally {
      setEditSaving(false);
    }
  };

  const handleDelete = async (outlet) => {
    if (!window.confirm(`Delete outlet "${outlet.name}" (${outlet.outletCode})? This cannot be undone.`)) return;
    setDeleting(outlet.outletCode);
    try {
      await outletService.deleteOutlet(outlet.outletCode);
      toast.success('Outlet deleted.');
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Unable to delete outlet.');
    } finally {
      setDeleting(null);
    }
  };

  const handleStatusSelect = (outlet, newStatus) => {
    if (newStatus === outlet.status) return;
    setStatusPending({ outletId: outlet.id, status: newStatus });
    setStatusRemark('');
  };

  const handleStatusConfirm = async () => {
    if (!statusPending) return;
    setStatusUpdating(statusPending.outletId);
    try {
      await outletService.updateOutletStatus(statusPending.outletId, {
        status: statusPending.status,
        remarks: statusRemark.trim() || null,
      });
      toast.success(`Status updated to ${statusPending.status.replaceAll('_', ' ')}.`);
      setOutlets((prev) => prev.map((o) => o.id === statusPending.outletId ? { ...o, status: statusPending.status } : o));
      setStatusPending(null);
      setStatusRemark('');
    } catch (err) {
      toast.error(err.message || 'Unable to update status.');
    } finally {
      setStatusUpdating(null);
    }
  };

  const updateEditForm = (field, value) => setEditForm((f) => ({ ...f, [field]: value }));
  const updateEditAddress = (field, value) => setEditForm((f) => ({ ...f, address: { ...f.address, [field]: value } }));

  const editSelectedTerritory = editForm ? territories.find((t) => t.territoryId === editForm.territoryId) : null;
  const editTerritoryStates = editSelectedTerritory?.states?.map((s) => s.state || s).filter(Boolean) || [];
  const editSelectedState = editSelectedTerritory?.states?.find((s) => (s.state || s) === editForm?.address?.state);
  const editCityOptions = editSelectedState?.cities?.filter(Boolean) || [];

  if (!canManageOutlets) {
    return (
      <main className="flex-1 p-3 sm:p-5 lg:p-8">
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
          Outlet management is available to administrators, supervisors, promoters, and sales representatives.
        </p>
      </main>
    );
  }

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 lg:p-8 scrollbar-thin">
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-4 sm:mb-6 flex flex-col gap-3 sm:gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1 sm:mb-2 text-xs font-semibold text-slate-400">Outlet access</p>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-slate-900">Outlet Management</h1>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={loadData} disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60">
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>
            {!formOpen && (
              <button type="button" onClick={openForm}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0F766E]">
                <Plus className="h-4 w-4" /> Add Outlet
              </button>
            )}
          </div>
        </div>

        {error && (
          <div role="alert" className="mb-5 flex items-center justify-between gap-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
            <span>{error}</span>
            <button type="button" onClick={loadData} className="font-bold underline">Retry</button>
          </div>
        )}

        {formOpen && (
          <form onSubmit={handleSubmit} className="mb-5 sm:mb-7 rounded-2xl border border-slate-200 bg-white p-3 sm:p-5 lg:p-7 shadow-sm">
            <div className="mb-5 flex items-start justify-between gap-4">
              <h2 className="text-lg font-bold text-slate-900">Add Outlet</h2>
              <button type="button" onClick={closeForm} aria-label="Close form" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            <section>
              <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">Outlet details</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  Outlet name *
                  <input required maxLength={500} value={form.name} onChange={(event) => updateForm('name', event.target.value)}
                    className={inputClass} />
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  Owner name
                  <input maxLength={500} value={form.ownerName} onChange={(event) => updateForm('ownerName', event.target.value)}
                    className={inputClass} />
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  Phone number *
                  <input required type="tel" inputMode="numeric"
                    value={form.phoneNumber} onChange={(event) => updateForm('phoneNumber', event.target.value)}
                    placeholder="Phone number" className={inputClass} />
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  Alternate phone
                  <input type="tel" inputMode="numeric"
                    value={form.alternatePhoneNumber} onChange={(event) => updateForm('alternatePhoneNumber', event.target.value)}
                    placeholder="Optional" className={inputClass} />
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  Email
                  <input type="email" maxLength={150} value={form.email} onChange={(event) => updateForm('email', event.target.value)}
                    className={inputClass} />
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  Outlet type *
                  <select required value={form.type} onChange={(event) => updateForm('type', event.target.value)} className={inputClass}>
                    {outletTypes.map((type) => <option key={type} value={type}>{type.replaceAll('_', ' ')}</option>)}
                  </select>
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  Grade
                  <select value={form.grade} onChange={(event) => updateForm('grade', event.target.value)} className={inputClass}>
                    <option value="">Not set</option>
                    {outletGrades.map((grade) => <option key={grade} value={grade}>Grade {grade}</option>)}
                  </select>
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  External / ERP code
                  <input maxLength={50} value={form.externalCode} onChange={(event) => updateForm('externalCode', event.target.value)}
                    className={inputClass} />
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  GSTIN
                  <input value={form.gstNumber} onChange={(event) => updateForm('gstNumber', event.target.value)}
                    placeholder="GSTIN" className={inputClass} />
                </label>
              </div>
            </section>

            <section className="mt-6">
              <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">Territory</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  Territory *
                  <select required value={form.territoryId} onChange={(event) => {
                    setForm((current) => ({
                      ...current,
                      territoryId: event.target.value,
                      address: { ...current.address, state: '' },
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
              </div>
            </section>

            <section className="mt-6">
              <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">Address</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <label className="sm:col-span-2 lg:col-span-3 space-y-1.5 text-xs font-semibold text-slate-700">
                  Address *
                  <textarea required maxLength={1000} rows={2} value={form.address.address} onChange={(event) => updateAddress('address', event.target.value)}
                    placeholder="Full address" className={inputClass} />
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  State *
                  <select required value={form.address.state} onChange={(event) => { updateAddress('state', event.target.value); updateAddress('city', ''); }} className={inputClass}>
                    <option value="">Select state</option>
                    {stateOptions.map((state) => <option key={state} value={state}>{state}</option>)}
                  </select>
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  City *
                  {cityOptions.length > 0 ? (
                    <select required value={form.address.city} onChange={(event) => updateAddress('city', event.target.value)} className={inputClass}>
                      <option value="">Select city</option>
                      {cityOptions.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  ) : (
                    <input required maxLength={100} value={form.address.city} onChange={(event) => updateAddress('city', event.target.value)}
                      placeholder="Enter city" className={inputClass} />
                  )}
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  PIN code *
                  <input required inputMode="numeric" value={form.address.pinCode}
                    onChange={(event) => updateAddress('pinCode', event.target.value)}
                    placeholder="PIN code" className={inputClass} />
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  Landmark
                  <input maxLength={200} value={form.address.landmark} onChange={(event) => updateAddress('landmark', event.target.value)}
                    className={inputClass} />
                </label>
              </div>
            </section>

            <section className="mt-6">
              <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Map coordinates</h3>
                <button type="button" onClick={fetchCurrentLocation} disabled={fetchingLocation}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2 text-xs font-bold text-teal-800 transition hover:bg-teal-100 disabled:cursor-wait disabled:opacity-60">
                  <LocateFixed className={`h-4 w-4 ${fetchingLocation ? 'animate-pulse' : ''}`} />
                  {fetchingLocation ? 'Fetching location...' : 'Use my current location'}
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  Latitude *
                  <input required type="number" min="-90" max="90" step="any" value={form.location.latitude}
                    onChange={(event) => setForm((current) => ({ ...current, location: { ...current.location, latitude: event.target.value } }))}
                    placeholder="e.g. 28.6139" className={inputClass} />
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  Longitude *
                  <input required type="number" min="-180" max="180" step="any" value={form.location.longitude}
                    onChange={(event) => setForm((current) => ({ ...current, location: { ...current.location, longitude: event.target.value } }))}
                    placeholder="e.g. 77.2090" className={inputClass} />
                </label>
              </div>
              {(() => {
                const latitude = Number(form.location.latitude);
                const longitude = Number(form.location.longitude);
                const hasValidCoordinates = form.location.latitude !== ''
                  && form.location.longitude !== ''
                  && Number.isFinite(latitude)
                  && Number.isFinite(longitude)
                  && latitude >= -90
                  && latitude <= 90
                  && longitude >= -180
                  && longitude <= 180;
                if (!hasValidCoordinates) {
                  return (
                    <div className="mt-4 flex min-h-36 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 text-center text-sm text-slate-500">
                      Enter valid latitude and longitude to preview the location on the map.
                    </div>
                  );
                }

                return (
                  <Suspense fallback={
                    <div className="mt-4 flex h-64 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-500">
                      Loading interactive map...
                    </div>
                  }>
                    <div className="mt-4">
                      <OutletLocationMap
                        latitude={latitude}
                        longitude={longitude}
                        onLocationChange={({ lat, lng }) => setForm((current) => ({
                          ...current,
                          location: {
                            latitude: lat.toFixed(6),
                            longitude: lng.toFixed(6),
                          },
                        }))}
                      />
                    </div>
                  </Suspense>
                );
              })()}
            </section>

            <label className="mt-5 flex items-start gap-2 text-xs font-medium text-slate-600">
              <input type="checkbox" checked={form.ignoreDuplicateWarning}
                onChange={(event) => updateForm('ignoreDuplicateWarning', event.target.checked)} className="mt-0.5" />
              I confirmed this is a different outlet, even if a similar nearby outlet exists.
            </label>

            <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button type="button" onClick={closeForm} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                Cancel
              </button>
              <button type="submit" disabled={saving || territories.length === 0}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0F766E] disabled:cursor-not-allowed disabled:opacity-60">
                <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Outlet'}
              </button>
            </div>
          </form>
        )}

        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Outlets</h2>
            <p className="text-xs text-slate-500">{filteredOutlets.length} {search.trim() ? 'matched' : 'total'}</p>
          </div>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search outlet, phone, territory"
            className={`${inputClass} sm:max-w-xs`} />
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm font-semibold text-slate-500">
            Loading outlets...
          </div>
        ) : filteredOutlets.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <Store className="mx-auto mb-3 h-8 w-8 text-slate-300" />
            <h3 className="font-bold text-slate-800">No outlets found</h3>
            <p className="mt-1 text-xs text-slate-500">Add an outlet, then assign it to a beat.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full min-w-[800px] text-left text-sm">
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Outlet</th>
                    <th className="px-5 py-3">Owner / Phone</th>
                    <th className="px-5 py-3">Type</th>
                    <th className="px-5 py-3">Location</th>
                    <th className="px-5 py-3">Beat</th>
                    <th className="px-5 py-3">Status</th>
                    {isAdmin && <th className="px-5 py-3">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedOutlets.map((outlet) => (
                    <tr key={outlet.id || outlet.outletCode} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <span className="block font-bold text-slate-900">{outlet.name || 'Unnamed outlet'}</span>
                        <span className="text-xs text-slate-400">{outlet.outletCode || 'Code pending'}</span>
                      </td>
                      <td className="px-5 py-4 text-slate-700">
                        <span className="block">{outlet.ownerName || '—'}</span>
                        <span className="text-xs text-slate-400">{outlet.phoneNumber || '—'}</span>
                      </td>
                      <td className="px-5 py-4 text-slate-700">{outlet.type?.replaceAll('_', ' ') || '—'}</td>
                      <td className="px-5 py-4 text-slate-700">
                        <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-[#0D9488]" />{outlet.city || '—'}</span>
                        <span className="text-xs text-slate-400">{outlet.pinCode || '—'}</span>
                      </td>
                      <td className="px-5 py-4 text-slate-700">{outlet.beatId || 'Not assigned'}</td>
                      <td className="px-5 py-4 text-slate-700">
                        {isAdmin ? (
                          <div className="flex flex-col gap-1.5">
                            <select
                              value={statusPending?.outletId === outlet.id ? statusPending.status : (outlet.status || '')}
                              disabled={statusUpdating === outlet.id}
                              onChange={(e) => handleStatusSelect(outlet, e.target.value)}
                              className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20 disabled:opacity-50"
                            >
                              {outletStatuses.map((s) => (
                                <option key={s} value={s}>{s.replaceAll('_', ' ')}</option>
                              ))}
                            </select>
                            {statusPending?.outletId === outlet.id && (
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  maxLength={500}
                                  value={statusRemark}
                                  onChange={(e) => setStatusRemark(e.target.value)}
                                  placeholder="Remark (optional)"
                                  className="w-28 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 outline-none focus:border-[#0D9488]"
                                />
                                <button type="button" onClick={handleStatusConfirm} disabled={statusUpdating === outlet.id}
                                  className="rounded-lg bg-[#0D9488] px-2 py-1 text-[10px] font-bold text-white hover:bg-[#0F766E] disabled:opacity-50">
                                  {statusUpdating === outlet.id ? '...' : 'OK'}
                                </button>
                                <button type="button" onClick={() => setStatusPending(null)}
                                  className="rounded-lg border border-slate-200 px-2 py-1 text-[10px] font-bold text-slate-500 hover:bg-slate-50">
                                  ✕
                                </button>
                              </div>
                            )}
                          </div>
                        ) : (outlet.status || '—')}
                      </td>
                      {isAdmin && (
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <button type="button" onClick={() => openEdit(outlet)} title="Edit outlet"
                              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-teal-50 hover:text-[#0D9488]">
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button type="button" onClick={() => handleDelete(outlet)} disabled={deleting === outlet.outletCode} title="Delete outlet"
                              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {isSearching ? (
              <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-xs text-slate-500">
                {filteredOutlets.length} {filteredOutlets.length === 1 ? 'result' : 'results'} found
              </div>
            ) : (
              <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <span>Rows per page</span>
                  <select value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))}
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20">
                    {pageSizeOptions.map((size) => <option key={size} value={size}>{size}</option>)}
                  </select>
                  <span className="text-slate-400">
                    {Math.min((safePage - 1) * pageSize + 1, filteredOutlets.length)}–{Math.min(safePage * pageSize, filteredOutlets.length)} of {filteredOutlets.length}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" disabled={safePage <= 1} onClick={() => setCurrentPage((p) => p - 1)}
                    className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed">
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="min-w-[80px] text-center text-xs font-semibold text-slate-700">
                    Page {safePage} of {totalPages}
                  </span>
                  <button type="button" disabled={safePage >= totalPages} onClick={() => setCurrentPage((p) => p + 1)}
                    className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed">
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {editOutlet && editForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3">
          <form onSubmit={handleEditSubmit} className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 sm:p-7 shadow-xl scrollbar-thin">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Edit Outlet</h2>
                <p className="text-xs text-slate-500">{editOutlet.outletCode}</p>
              </div>
              <button type="button" onClick={() => { setEditOutlet(null); setEditForm(null); }} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            <section>
              <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">Outlet details</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  Outlet name *
                  <input required maxLength={500} value={editForm.name} onChange={(e) => updateEditForm('name', e.target.value)} className={inputClass} />
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  Owner name
                  <input maxLength={500} value={editForm.ownerName} onChange={(e) => updateEditForm('ownerName', e.target.value)} className={inputClass} />
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  Phone number *
                  <input required type="tel" value={editForm.phoneNumber} onChange={(e) => updateEditForm('phoneNumber', e.target.value)} className={inputClass} />
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  Alternate phone
                  <input type="tel" value={editForm.alternatePhoneNumber} onChange={(e) => updateEditForm('alternatePhoneNumber', e.target.value)} className={inputClass} />
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  Email
                  <input type="email" maxLength={150} value={editForm.email} onChange={(e) => updateEditForm('email', e.target.value)} className={inputClass} />
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  GSTIN
                  <input value={editForm.gstNumber} onChange={(e) => updateEditForm('gstNumber', e.target.value)} className={inputClass} />
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  Outlet type
                  <select value={editForm.type} onChange={(e) => updateEditForm('type', e.target.value)} className={inputClass}>
                    {outletTypes.map((t) => <option key={t} value={t}>{t.replaceAll('_', ' ')}</option>)}
                  </select>
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  Grade
                  <select value={editForm.grade} onChange={(e) => updateEditForm('grade', e.target.value)} className={inputClass}>
                    <option value="">Not set</option>
                    {outletGrades.map((g) => <option key={g} value={g}>Grade {g}</option>)}
                  </select>
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  Territory
                  <select value={editForm.territoryId} onChange={(e) => {
                    setEditForm((f) => ({ ...f, territoryId: e.target.value, address: { ...f.address, state: '', city: '' } }));
                  }} className={inputClass}>
                    <option value="">Select territory</option>
                    {territories.map((t) => <option key={t.territoryId} value={t.territoryId}>{t.territoryName || t.territoryId}</option>)}
                  </select>
                </label>
              </div>
            </section>

            <section className="mt-6">
              <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">Address</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="sm:col-span-2 space-y-1.5 text-xs font-semibold text-slate-700">
                  Address *
                  <textarea required maxLength={1000} rows={2} value={editForm.address.address} onChange={(e) => updateEditAddress('address', e.target.value)} className={inputClass} />
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  State *
                  <select required value={editForm.address.state} onChange={(e) => {
                    setEditForm((f) => ({ ...f, address: { ...f.address, state: e.target.value, city: '' } }));
                  }} className={inputClass} disabled={!editForm.territoryId}>
                    <option value="">{editForm.territoryId ? 'Select state' : 'Select territory first'}</option>
                    {editTerritoryStates.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  City *
                  {editCityOptions.length > 0 ? (
                    <select required value={editForm.address.city} onChange={(e) => updateEditAddress('city', e.target.value)} className={inputClass} disabled={!editForm.address.state}>
                      <option value="">{editForm.address.state ? 'Select city' : 'Select state first'}</option>
                      {editCityOptions.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  ) : (
                    <input required maxLength={100} value={editForm.address.city} onChange={(e) => updateEditAddress('city', e.target.value)}
                      placeholder={editForm.address.state ? 'Enter city' : 'Select state first'} className={inputClass} disabled={!editForm.address.state} />
                  )}
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  PIN code *
                  <input required value={editForm.address.pinCode} onChange={(e) => updateEditAddress('pinCode', e.target.value)} className={inputClass} />
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  Landmark
                  <input maxLength={200} value={editForm.address.landmark} onChange={(e) => updateEditAddress('landmark', e.target.value)} className={inputClass} />
                </label>
              </div>
            </section>

            <section className="mt-6">
              <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">Location</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  Latitude
                  <input type="number" min="-90" max="90" step="any" value={editForm.location.latitude}
                    onChange={(e) => setEditForm((f) => ({ ...f, location: { ...f.location, latitude: e.target.value } }))} className={inputClass} />
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  Longitude
                  <input type="number" min="-180" max="180" step="any" value={editForm.location.longitude}
                    onChange={(e) => setEditForm((f) => ({ ...f, location: { ...f.location, longitude: e.target.value } }))} className={inputClass} />
                </label>
              </div>
            </section>

            <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button type="button" onClick={() => { setEditOutlet(null); setEditForm(null); }}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
              <button type="submit" disabled={editSaving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0F766E] disabled:cursor-not-allowed disabled:opacity-60">
                <Save className="h-4 w-4" /> {editSaving ? 'Saving...' : 'Update Outlet'}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
