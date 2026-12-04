import { useEffect, useState } from 'react';
import { ArrowLeft, ExternalLink, MapPin, Phone, Store } from 'lucide-react';
import { getBeatOutletDetails } from '../../services/outletService';

const getAddress = (address) => (
  [
    address?.line1,
    address?.line2,
    address?.area,
    address?.city,
    address?.district,
    address?.state,
    address?.pinCode,
  ].filter(Boolean).join(', ')
);

function Info({ label, value }) {
  if (!value) return null;
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-slate-800">{value}</p>
    </div>
  );
}

export default function BeatOutletsPage({
  beat,
  onBack,
  backLabel = 'Back to My Beats',
  showAssignmentInfo = false,
}) {
  const [outlets, setOutlets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadOutlets = async () => {
      try {
        const result = await getBeatOutletDetails(beat);

        if (active) {
          setOutlets(result.outlets);
          const warnings = [];
          if (result.failedReferences.length > 0) {
            warnings.push(`Could not load details for ${result.failedReferences.length} assigned outlet(s): ${result.failedReferences.join(', ')}`);
          }
          if (result.linkedLookupFailed) {
            warnings.push('Could not check for additional outlets linked to this beat.');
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

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 lg:p-8 scrollbar-thin">
      <div className="mx-auto max-w-[1400px]">
        <button type="button" onClick={onBack}
          className="mb-3 sm:mb-5 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 sm:px-4 sm:py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
          <ArrowLeft className="h-4 w-4" /> {backLabel}
        </button>

        <div className="mb-4 sm:mb-6 rounded-2xl border border-teal-100 bg-gradient-to-r from-teal-50 to-white p-3 sm:p-5 lg:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-teal-700">Beat details</p>
              <h1 className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900">{beat.beatId}</h1>
              <p className="mt-1 text-sm text-slate-600">
                {[beat.city, beat.state, beat.territoryId].filter(Boolean).join(' · ') || 'Location not set'}
              </p>
              <p className="mt-2 text-xs font-semibold text-slate-500">
                {Array.isArray(beat.beatDays) ? beat.beatDays.join(', ') : 'Visit days not set'}
                {beat.frequency ? ` · ${beat.frequency}` : ''}
              </p>
            </div>
            <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${
              beat.beatStatus === 'ACTIVE'
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-slate-100 text-slate-600'
            }`}>
              {beat.beatStatus || 'STATUS N/A'}
            </span>
          </div>
          {showAssignmentInfo && (
            <p className="mt-4 border-t border-teal-100 pt-3 text-xs font-medium text-slate-600">
              <span className="font-bold text-slate-700">Assigned to: </span>
              {(Array.isArray(beat.assignedUserNames) && beat.assignedUserNames.length > 0
                ? beat.assignedUserNames.join(', ')
                : beat.userName) || 'No users assigned'}
            </p>
          )}
        </div>

        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Assigned outlets</h2>
            <p className="text-xs text-slate-500">{loading ? 'Loading...' : `${outlets.length} outlet(s)`}</p>
          </div>
        </div>

        {error && (
          <div role="alert" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-medium text-amber-800">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-[#0D9488] border-t-transparent" />
            <p className="text-sm font-semibold text-slate-500">Loading outlet information...</p>
          </div>
        ) : outlets.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <Store className="mx-auto mb-3 h-8 w-8 text-slate-300" />
            <h2 className="text-base font-bold text-slate-800">No outlet information found</h2>
            <p className="mt-1 text-sm text-slate-500">
              This beat has no linked outlets, or the linked outlet records are unavailable to your account.
            </p>
          </div>
        ) : (
          <div className="grid gap-2 sm:gap-4 lg:grid-cols-2">
            {outlets.map((outlet) => {
              const location = outlet.location;
              const mapsUrl = location?.latitude != null && location?.longitude != null
                ? `https://www.google.com/maps?q=${encodeURIComponent(`${location.latitude},${location.longitude}`)}`
                : '';

              return (
                <article key={outlet.id || outlet.outletCode} className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-400">{outlet.outletCode || 'Outlet'}</p>
                      <h3 className="mt-1 truncate text-lg font-extrabold text-slate-900">{outlet.name || 'Unnamed outlet'}</h3>
                      <p className="mt-1 text-xs font-medium text-slate-500">
                        {[outlet.type?.replaceAll('_', ' '), outlet.grade ? `Grade ${outlet.grade}` : null, outlet.status]
                          .filter(Boolean).join(' · ')}
                      </p>
                    </div>
                    {outlet.phoneNumber && (
                      <a href={`tel:${outlet.phoneNumber}`} aria-label={`Call ${outlet.name || 'outlet'}`}
                        className="shrink-0 rounded-xl bg-teal-50 p-2.5 text-[#0D9488] hover:bg-teal-100">
                        <Phone className="h-4 w-4" />
                      </a>
                    )}
                  </div>

                  <div className="grid gap-4 py-4 sm:grid-cols-2">
                    <Info label="Owner" value={outlet.ownerName} />
                    <Info label="Phone" value={outlet.phoneNumber} />
                    <Info label="Alternate phone" value={outlet.alternatePhoneNumber} />
                    <Info label="Email" value={outlet.email} />
                    <Info label="GSTIN" value={outlet.gstNumber} />
                    <Info label="External code" value={outlet.externalCode} />
                    <Info label="Territory" value={outlet.territoryId} />
                  </div>

                  <div className="border-t border-slate-100 py-4">
                    <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                      <MapPin className="h-4 w-4 text-[#0D9488]" /> Address
                    </div>
                    {getAddress(outlet.address) ? (
                      <p className="text-sm font-medium leading-6 text-slate-700">
                        {getAddress(outlet.address)}
                        {outlet.address?.landmark ? <span className="block text-xs text-slate-500">Landmark: {outlet.address.landmark}</span> : null}
                      </p>
                    ) : (
                      <p className="text-sm text-slate-400">Address not available.</p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs font-medium text-slate-600">
                      {location?.latitude != null && location?.longitude != null
                        ? `Lat ${location.latitude}, Long ${location.longitude}`
                        : 'Location coordinates not available.'}
                    </p>
                    {mapsUrl && (
                      <a href={mapsUrl} target="_blank" rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D9488] hover:text-[#0F766E]">
                        Open map <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
