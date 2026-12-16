import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock3,
  KeyRound,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';

const formatLabel = (value) => value
  ? value.toLowerCase().split('_').map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(' ')
  : 'Not set';

const formatDate = (value) => {
  if (!value) return 'Not available';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not available';
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
};

function Detail({ label, value, icon: Icon }) {
  return (
    <div className="flex min-w-0 gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
      {Icon && (
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#0D9488] shadow-sm">
          <Icon className="h-4 w-4" />
        </span>
      )}
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-slate-800">{value || 'Not provided'}</p>
      </div>
    </div>
  );
}

function Section({ title, icon: Icon, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-5 lg:p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <Icon className="h-5 w-5 text-[#0D9488]" />
        <h2 className="text-base font-extrabold text-slate-900">{title}</h2>
      </div>
      {children}
    </section>
  );
}

export default function ProfilePage() {
  const { user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const navigate = useNavigate();
  const [profile, setProfile] = useState(currentUser);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProfile = async () => {
    setLoading(true);
    setError('');
    try {
      const freshProfile = await authService.getMyProfile();
      if (!freshProfile || typeof freshProfile !== 'object' || !freshProfile.id) {
        throw new Error('The profile API returned an invalid response.');
      }
      setProfile(freshProfile);
    } catch (requestError) {
      setError(requestError.message || 'Unable to load your profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadProfile();
  }, []);

  const displayName = profile?.fullName || profile?.userName || 'Your Profile';
  const statusClass = profile?.status === 'ACTIVE'
    ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
    : 'bg-amber-50 text-amber-700 ring-amber-200';

  return (
    <main className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-5 lg:p-8 scrollbar-thin">
      <div className="mx-auto max-w-[1100px]">
        <div className="mb-5 flex items-center justify-between gap-3">
          <button type="button" onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <button type="button" onClick={loadProfile} disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>

        <header className="mb-5 overflow-hidden rounded-2xl border border-teal-100 bg-white shadow-sm">
          <div className="h-24 bg-gradient-to-r from-[#0D9488] via-teal-500 to-cyan-400" />
          <div className="flex flex-col gap-3 sm:gap-4 px-3 pb-4 sm:px-5 sm:pb-5 sm:flex-row sm:items-end sm:justify-between lg:px-7">
            <div className="-mt-10 flex min-w-0 items-end gap-4">
              {profile?.profileImageUrl ? (
                <img src={profile.profileImageUrl} alt={`${displayName} profile`}
                  className="h-20 w-20 rounded-2xl border-4 border-white bg-white object-cover shadow-md" />
              ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-[#0D9488] text-2xl font-extrabold text-white shadow-md">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 pb-1">
                <h1 className="truncate text-xl font-extrabold text-slate-900 sm:text-2xl">{displayName}</h1>
                <p className="mt-0.5 truncate text-sm font-medium text-slate-500">@{profile?.userName || 'username unavailable'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:pb-1">
              <span className="rounded-full bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-700">
                {formatLabel(profile?.role)}
              </span>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${statusClass}`}>
                <CheckCircle2 className="h-3.5 w-3.5" /> {formatLabel(profile?.status)}
              </span>
            </div>
          </div>
        </header>

        {error && (
          <div role="alert" className="mb-5 flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700 sm:flex-row sm:items-center sm:justify-between">
            <span>{error}</span>
            <button type="button" onClick={loadProfile} className="font-bold underline">Try again</button>
          </div>
        )}

        {loading && !profile ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-[#0D9488] border-t-transparent" />
            <p className="text-sm font-semibold text-slate-500">Loading your profile...</p>
          </div>
        ) : (
          <div className="space-y-5">
            {profile?.mustChangePassword && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-800">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                You need to change your temporary password.
              </div>
            )}

            <button
              type="button"
              onClick={() => navigate('/change-password')}
              className="inline-flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-5 py-3 text-sm font-bold text-[#0D9488] shadow-sm transition hover:bg-teal-100"
            >
              <KeyRound className="h-4 w-4" /> Change Password
            </button>

            <Section title="Personal information" icon={UserRound}>
              <div className="grid gap-3 sm:grid-cols-2">
                <Detail label="Full name" value={profile?.fullName} icon={UserRound} />
                <Detail label="Username" value={profile?.userName} icon={BriefcaseBusiness} />
                <Detail label="Email address" value={profile?.email} icon={Mail} />
                <Detail label="Phone number" value={profile?.phoneNumber} icon={Phone} />
              </div>
            </Section>

            <Section title="Work & reporting" icon={BriefcaseBusiness}>
              <div className="grid gap-3 sm:grid-cols-2">
                <Detail label="Role" value={formatLabel(profile?.role)} icon={BriefcaseBusiness} />
                <Detail
                  label="Manager"
                  value={profile?.managerName
                    ? `${profile.managerName}${profile.managerRole ? ` · ${formatLabel(profile.managerRole)}` : ''}`
                    : profile?.managerId
                      ? `Manager profile unavailable (ID: ${profile.managerId})`
                      : 'No manager assigned'}
                  icon={UserRound}
                />
                {profile?.statusReason && (
                  <Detail label="Account status note" value={profile.statusReason} icon={ShieldCheck} />
                )}
              </div>
            </Section>

            <Section title="Account activity" icon={Clock3}>
              <div className="grid gap-3 sm:grid-cols-2">
                <Detail label="Last login" value={formatDate(profile?.lastLoginAt)} icon={Clock3} />
                <Detail label="Account created" value={formatDate(profile?.createdAt)} icon={CalendarDays} />
                <Detail label="Last profile update" value={formatDate(profile?.updatedAt)} icon={CalendarDays} />
              </div>
            </Section>
          </div>
        )}
      </div>
    </main>
  );
}
