import { useEffect, useState } from 'react';
import { ArrowLeft, ExternalLink, Store } from 'lucide-react';
import { getBeatOutletDetails } from '../../services/outletService';
import { employeeService } from '../../services/employeeService';

const getShortAddress = (address) => (
  [address?.city, address?.district, address?.state].filter(Boolean).join(', ')
);

export default function BeatOutletsPage({
  beat,
  onBack,
  backLabel = 'Back',
  showAssignmentInfo = false,
}) {
  const [outlets, setOutlets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [assignedUsers, setAssignedUsers] = useState([]);

  useEffect(() => {
    let active = true;

    const loadOutlets = async () => {
      try {
        const result = await getBeatOutletDetails(beat);

        if (active) {
          setOutlets(result.outlets);
          const warnings = [];
          if (result.failedReferences.length > 0) {
            warnings.push(`${result.failedReferences.length} outlet details unavailable`);
          }
          if (result.linkedLookupFailed) {
            warnings.push('Some outlet data could not be loaded.');
          }
          setError(warnings.join(' '));
        }
      } catch (requestError) {
        if (active) setError(requestError.message || 'Unable to load beat outlets.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadOutlets();
    return () => {
      active = false;
    };
  }, [beat]);

  useEffect(() => {
    const ids = Array.isArray(beat.assignedUserIds) ? beat.assignedUserIds.filter(Boolean) : [];
    if (ids.length === 0) return;
    let active = true;
    const resolve = async () => {
      const results = await Promise.allSettled(ids.map((id) => employeeService.getEmployeeById(id)));
      if (!active) return;
      setAssignedUsers(
        results
          .filter((r) => r.status === 'fulfilled' && r.value)
          .map((r) => r.value)
      );
    };
    resolve();
    return () => { active = false; };
  }, [beat.assignedUserIds]);

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 lg:p-8 scrollbar-thin">
      <div className="mx-auto max-w-[1400px]">
        <button type="button" onClick={onBack}
          className="mb-3 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
          <ArrowLeft className="h-4 w-4" /> {backLabel}
        </button>

        {/* Beat info — compact */}
        <div className="mb-4 rounded-xl border border-slate-200 bg-white p-3 sm:p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <h1 className="text-lg font-extrabold text-slate-900">{beat.beatId}</h1>
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                beat.beatStatus === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
              }`}>
                {beat.beatStatus || '—'}
              </span>
            </div>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-x-6 gap-y-1.5 text-xs text-slate-600">
            <span><strong className="text-slate-500">Territory:</strong> {beat.territoryId || '—'}</span>
            <span><strong className="text-slate-500">Location:</strong> {[beat.city, beat.state].filter(Boolean).join(', ') || '—'}</span>
            <span><strong className="text-slate-500">Frequency:</strong> {beat.frequency || '—'}</span>
            <span><strong className="text-slate-500">Days:</strong> {Array.isArray(beat.beatDays) ? beat.beatDays.map(d => d.slice(0, 3)).join(', ') : '—'}</span>
          </div>
        </div>

        {/* Assigned users */}
        {showAssignmentInfo && (
          <div className="mb-4 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">Assigned Users</p>
            <div className="flex flex-wrap gap-2">
              {assignedUsers.length > 0 ? (
                assignedUsers.map((u) => (
                  <span key={u.id} className="inline-flex items-center rounded-lg bg-teal-50 border border-teal-100 px-2.5 py-1 text-xs font-semibold text-teal-800">
                    {u.fullName || u.userName}
                  </span>
                ))
              ) : (Array.isArray(beat.assignedUserNames) && beat.assignedUserNames.length > 0) ? (
                beat.assignedUserNames.map((name) => (
                  <span key={name} className="inline-flex items-center rounded-lg bg-teal-50 border border-teal-100 px-2.5 py-1 text-xs font-semibold text-teal-800">
                    {name}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400">No users assigned</span>
              )}
            </div>
          </div>
        )}

        {/* Outlets heading */}
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-700">
            Outlets{!loading && `: ${outlets.length}`}
          </h2>
        </div>

        {error && (
          <div role="alert" className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-800">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <div className="mx-auto mb-2 h-7 w-7 animate-spin rounded-full border-[3px] border-[#0D9488] border-t-transparent" />
            <p className="text-sm font-semibold text-slate-500">Loading...</p>
          </div>
        ) : outlets.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <Store className="mx-auto mb-2 h-7 w-7 text-slate-300" />
            <p className="text-sm font-bold text-slate-700">No outlets</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full min-w-[800px] text-left text-sm">
                <thead className="bg-slate-50 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5">Outlet</th>
                    <th className="px-4 py-2.5">Owner</th>
                    <th className="px-4 py-2.5">Phone</th>
                    <th className="px-4 py-2.5">Location</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5 text-right">Map</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {outlets.map((outlet) => {
                    const loc = outlet.location;
                    const mapsUrl = loc?.latitude != null && loc?.longitude != null
                      ? `https://www.google.com/maps?q=${encodeURIComponent(`${loc.latitude},${loc.longitude}`)}`
                      : '';

                    return (
                      <tr key={outlet.id || outlet.outletCode} className="hover:bg-slate-50/70">
                        <td className="px-4 py-2.5">
                          <p className="font-bold text-slate-800 truncate max-w-[200px]">{outlet.name || 'Unnamed'}</p>
                          <p className="text-[11px] text-slate-400">{outlet.outletCode || ''}{outlet.type ? ` · ${outlet.type.replaceAll('_', ' ')}` : ''}</p>
                        </td>
                        <td className="px-4 py-2.5 text-slate-700">{outlet.ownerName || '—'}</td>
                        <td className="px-4 py-2.5">
                          {outlet.phoneNumber ? (
                            <a href={`tel:${outlet.phoneNumber}`} className="text-[#0D9488] font-medium hover:underline">{outlet.phoneNumber}</a>
                          ) : '—'}
                        </td>
                        <td className="px-4 py-2.5 text-slate-600 max-w-[200px] truncate">{getShortAddress(outlet.address) || '—'}</td>
                        <td className="px-4 py-2.5">
                          <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            outlet.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {outlet.status || '—'}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          {mapsUrl ? (
                            <a href={mapsUrl} target="_blank" rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-bold text-[#0D9488] hover:text-[#0F766E]">
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          ) : (
                            <span className="text-xs text-slate-300">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-2 text-xs font-medium text-slate-400">
              {outlets.length} outlets
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
