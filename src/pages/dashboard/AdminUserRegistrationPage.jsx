import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Loader2, Mail, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { employeeService } from '../../services/employeeService';
import { territoryService } from '../../services/territoryService';

const roles = [
  { value: 'NATIONAL_HEAD', label: 'National Head' },
  { value: 'REGIONAL_MANAGER', label: 'Regional Manager' },
  { value: 'AREA_MANAGER', label: 'Area Manager' },
  { value: 'SALES_OFFICER', label: 'Sales Officer' },
  { value: 'SUPERVISOR', label: 'Supervisor' },
  { value: 'SALES_REPRESENTATIVE', label: 'Sales Representative' },
  { value: 'PROMOTER', label: 'Promoter' },
];

const allowedManagerRoles = {
  NATIONAL_HEAD: ['ADMIN'],
  REGIONAL_MANAGER: ['NATIONAL_HEAD'],
  AREA_MANAGER: ['REGIONAL_MANAGER'],
  SALES_OFFICER: ['AREA_MANAGER'],
  SUPERVISOR: ['SALES_OFFICER'],
  SALES_REPRESENTATIVE: ['SALES_OFFICER'],
  PROMOTER: ['SUPERVISOR'],
};

const emptyForm = {
  userName: '',
  fullName: '',
  phoneNumber: '',
  email: '',
  role: 'SALES_REPRESENTATIVE',
  managerId: '',
  territoryIds: [],
};

export default function AdminUserRegistrationPage() {
  const { user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const [form, setForm] = useState(emptyForm);
  const [managers, setManagers] = useState([]);
  const [territories, setTerritories] = useState([]);
  const [loadingManagers, setLoadingManagers] = useState(true);
  const [loadingTerritories, setLoadingTerritories] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;
    employeeService.getActiveEmployees()
      .then((users) => {
        if (active) setManagers(users);
      })
      .catch((error) => {
        if (active) setErrorMessage(error.message || 'Unable to load active users for manager assignment.');
      })
      .finally(() => {
        if (active) setLoadingManagers(false);
      });

    territoryService.getAllTerritories()
      .then((list) => {
        if (active) setTerritories(Array.isArray(list) ? list : []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingTerritories(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const availableManagers = useMemo(() => {
    const activeUsers = [...managers];
    if (currentUser?.id && !activeUsers.some((user) => user.id === currentUser.id)) {
      activeUsers.push(currentUser);
    }
    const rolesForManager = allowedManagerRoles[form.role] || [];
    return activeUsers.filter((user) => rolesForManager.includes(user.role));
  }, [currentUser, form.role, managers]);

  const isNationalHead = form.role === 'NATIONAL_HEAD';

  const updateField = (field, value) => {
    setForm((current) => {
      const updated = { ...current, [field]: value };
      if (field === 'role') {
        updated.managerId = '';
        updated.territoryIds = value === 'NATIONAL_HEAD'
          ? territories.map((t) => t.territoryId)
          : [];
      }
      return updated;
    });
    setErrorMessage('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!isNationalHead && form.territoryIds.length === 0) {
      setErrorMessage('Select at least one territory.');
      return;
    }
    setErrorMessage('');
    setSubmitting(true);

    try {
      const created = await employeeService.createEmployee({
        userName: form.userName.trim(),
        fullName: form.fullName.trim(),
        phoneNumber: form.phoneNumber.trim(),
        email: form.email.trim(),
        role: form.role,
        managerId: form.managerId,
        territoryIds: form.territoryIds,
      });
      setResult(created);
    } catch (error) {
      setErrorMessage(error.message || 'Unable to create the user.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = 'w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-800 outline-none transition focus:border-[#0D9488] focus:bg-white focus:ring-4 focus:ring-[#0D9488]/10';

  return (
    <main className="flex-1 min-h-0 w-full overflow-y-auto px-3 py-4 sm:px-5 sm:py-6 lg:px-8 lg:py-8 scrollbar-thin">
      <div className="mx-auto max-w-5xl">
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-400">
          <span>Admin</span>
          <span>&gt;</span>
          <span className="text-slate-700">Register User</span>
        </div>
        <div className="mb-7 flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0D9488]/10 text-[#0D9488]">
            <UserPlus className="h-5 w-5" />
          </div>
          <div className="flex items-center">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-slate-900">Register User</h1>
          </div>
        </div>

        {result ? (
          <section className="rounded-2xl border border-emerald-200 bg-white p-3 sm:p-5 lg:p-8 shadow-sm">
            <div className="max-w-2xl rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                {result.emailSent ? <Mail className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
              </div>
              <h3 className="text-xl font-black text-slate-900">User created</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {result.emailSent
                  ? `Temporary password sent to ${result.user?.email || 'the user email address'}.`
                  : 'The account was created, but the backend reports that the temporary password email was not sent.'}
              </p>
              {!result.emailSent && result.temporaryPassword && (
                <div className="mt-4 rounded-xl border border-amber-200 bg-white p-4">
                  <p className="text-xs font-bold text-amber-800">Temporary password (share securely)</p>
                  <code className="mt-2 block break-all text-sm font-black text-slate-900">{result.temporaryPassword}</code>
                </div>
              )}
              <button type="button" onClick={() => { setResult(null); setForm(emptyForm); setErrorMessage(''); }}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#0F766E]">
                <UserPlus className="h-4 w-4" />
                Register another user
              </button>
            </div>
          </section>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6 rounded-2xl border border-slate-200 bg-white p-3 sm:p-5 lg:p-8 shadow-sm">
            {errorMessage && (
              <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-xs font-bold text-slate-700">Username *</span>
                <input required minLength={3} maxLength={30} pattern="[A-Za-z0-9._-]{3,30}" value={form.userName}
                  onChange={(event) => updateField('userName', event.target.value)} placeholder="e.g. ravi.kumar" className={inputClass} />
              </label>
              <label className="block">
                <span className="mb-2 block text-xs font-bold text-slate-700">Full name *</span>
                <input required maxLength={100} value={form.fullName}
                  onChange={(event) => updateField('fullName', event.target.value)} placeholder="User's full name" className={inputClass} />
              </label>
              <label className="block">
                <span className="mb-2 block text-xs font-bold text-slate-700">Phone number *</span>
                <input required type="tel" inputMode="numeric" value={form.phoneNumber}
                  onChange={(event) => updateField('phoneNumber', event.target.value)} placeholder="Phone number" className={inputClass} />
              </label>
              <label className="block">
                <span className="mb-2 block text-xs font-bold text-slate-700">Email *</span>
                <input required type="email" maxLength={150} value={form.email}
                  onChange={(event) => updateField('email', event.target.value)} placeholder="user@company.com" className={inputClass} />
              </label>
              <label className="block">
                <span className="mb-2 block text-xs font-bold text-slate-700">Role *</span>
                <select required value={form.role} onChange={(event) => updateField('role', event.target.value)} className={inputClass}>
                  {roles.map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-2 block text-xs font-bold text-slate-700">Manager *</span>
                <select required value={form.managerId} onChange={(event) => updateField('managerId', event.target.value)} disabled={loadingManagers || availableManagers.length === 0} className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-60`}>
                  <option value="">{loadingManagers ? 'Loading managers...' : 'Select a manager'}</option>
                  {availableManagers.map((manager) => (
                    <option key={manager.id} value={manager.id}>
                      {manager.fullName || manager.userName} ({manager.userName}) - {manager.role?.replace(/_/g, ' ')}
                    </option>
                  ))}
                </select>
                {!loadingManagers && availableManagers.length === 0 && (
                  <span className="mt-1 block text-[11px] text-amber-700">No active manager found for this role.</span>
                )}
              </label>
              <fieldset className="block sm:col-span-2">
                <legend className="mb-2 block text-xs font-bold text-slate-700">
                  Territory {!isNationalHead && '*'}{' '}
                  {form.territoryIds.length > 0 && <span className="font-normal text-slate-400">({form.territoryIds.length} selected)</span>}
                </legend>
                {isNationalHead ? (
                  <p className="text-xs text-slate-500">All territories are auto-assigned to National Head.</p>
                ) : loadingTerritories ? (
                  <p className="text-xs text-slate-500">Loading territories...</p>
                ) : territories.length === 0 ? (
                  <p className="text-xs text-amber-700">No territories found. Create a territory first.</p>
                ) : (
                  <div className="grid max-h-48 gap-1.5 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3 scrollbar-thin sm:grid-cols-2 lg:grid-cols-3">
                    {territories.map((territory) => (
                      <label key={territory.territoryId} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs hover:bg-white">
                        <input type="checkbox"
                          checked={form.territoryIds.includes(territory.territoryId)}
                          onChange={() => {
                            setForm((current) => {
                              const has = current.territoryIds.includes(territory.territoryId);
                              return {
                                ...current,
                                territoryIds: has
                                  ? current.territoryIds.filter((id) => id !== territory.territoryId)
                                  : [...current.territoryIds, territory.territoryId],
                              };
                            });
                          }}
                        />
                        <span className="font-semibold text-slate-800">{territory.territoryName || territory.territoryId}</span>
                      </label>
                    ))}
                  </div>
                )}
              </fieldset>
            </div>

            <div className="flex justify-end border-t border-slate-100 pt-5">
              <button type="submit" disabled={submitting || loadingManagers || availableManagers.length === 0}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0F766E] disabled:cursor-not-allowed disabled:opacity-60">
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {submitting ? 'Creating user...' : 'Create user'}
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
