import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, MapPin, RefreshCw, Store } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { beatService } from '../../services/beatService';
import { useGsapReveal } from '../../hooks/useGsapReveal';
import BeatOutletsPage from './BeatOutletsPage';

const beatRecipientRoles = ['PROMOTER', 'SALES_REPRESENTATIVE', 'SUPERVISOR'];

export default function MyBeatsPage() {
  const { user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const [beats, setBeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedBeat, setSelectedBeat] = useState(null);
  const canViewBeats = beatRecipientRoles.includes(currentUser?.role);
  const cardsRef = useGsapReveal(beats);

  const loadBeats = useCallback(async () => {
    if (!beatRecipientRoles.includes(currentUser?.role) || !currentUser?.userName) {
      setBeats([]);
      setError('');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const myBeats = await beatService.getMyBeats();
      if (!Array.isArray(myBeats)) {
        throw new Error('Unexpected response while loading beats.');
      }
      setBeats(myBeats);
    } catch (requestError) {
      setError(requestError.message || 'Unable to load your allocated beats.');
      setBeats([]);
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadBeats();
  }, [loadBeats]);

  if (!canViewBeats) {
    return (
      <main className="flex-1 overflow-y-auto p-3 sm:p-5 lg:p-8">
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-medium text-amber-800">
          My Beats is available to Supervisors, Promoters and Sales Representatives.
        </p>
      </main>
    );
  }

  if (selectedBeat) {
    return <BeatOutletsPage beat={selectedBeat} onBack={() => setSelectedBeat(null)} />;
  }

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 lg:p-8 scrollbar-thin">
      <div className="mx-auto w-full max-w-[1400px]">
        <div className="mb-4 sm:mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1 sm:mb-2 text-xs font-semibold text-slate-400">Field dashboard</p>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-slate-900">
              My Allocated Beats
            </h1>
          </div>
          <button
            type="button"
            onClick={loadBeats}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        <section className="mb-4 sm:mb-6 rounded-2xl border border-teal-100 bg-gradient-to-r from-teal-50 to-white p-3 sm:p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-teal-700">Assigned beats</p>
          <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">{loading ? '—' : beats.length}</p>
        </section>

        {error ? (
          <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm font-medium text-rose-700">
            {error}
          </div>
        ) : loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-[#0D9488] border-t-transparent" />
            <p className="text-sm font-semibold text-slate-500">Loading your allocated beats...</p>
          </div>
        ) : beats.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <MapPin className="mx-auto mb-3 h-8 w-8 text-slate-300" />
            <h2 className="text-base font-bold text-slate-800">No beats assigned yet</h2>
            <p className="mt-1 text-sm text-slate-500">Your manager can assign beats to your account.</p>
          </div>
        ) : (
          <div ref={cardsRef} className="grid gap-2 sm:gap-3 lg:gap-4 md:grid-cols-2 xl:grid-cols-3">
            {beats.map((beat) => (
              <button key={beat.beatId} type="button" onClick={() => setSelectedBeat(beat)}
                className="gsap-card rounded-2xl border border-slate-200 bg-white p-3 sm:p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-teal-500">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Beat</p>
                    <h2 className="mt-1 text-lg font-extrabold text-slate-900">{beat.beatId}</h2>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    beat.beatStatus === 'ACTIVE'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}>
                    {beat.beatStatus || 'STATUS N/A'}
                  </span>
                </div>

                <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-sm">
                  <p className="flex items-center gap-2 text-slate-600">
                    <MapPin className="h-4 w-4 shrink-0 text-[#0D9488]" />
                    {[beat.city, beat.state].filter(Boolean).join(', ') || beat.territoryId || 'Location not set'}
                  </p>
                  <p className="flex items-center gap-2 text-slate-600">
                    <Store className="h-4 w-4 shrink-0 text-[#0D9488]" />
                    {Array.isArray(beat.outletIds) ? beat.outletIds.length : 0} assigned outlets
                  </p>
                  <p className="flex items-start gap-2 text-slate-600">
                    <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" />
                    <span>
                      {Array.isArray(beat.beatDays) && beat.beatDays.length > 0
                        ? beat.beatDays.join(', ')
                        : 'No visit days set'}
                      {beat.frequency ? ` · ${beat.frequency}` : ''}
                    </span>
                  </p>
                  {beat.territoryId && (
                    <p className="text-xs font-medium text-slate-400">Territory: {beat.territoryId}</p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
