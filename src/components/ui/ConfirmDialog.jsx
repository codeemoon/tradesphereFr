import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, PackageCheck } from 'lucide-react';
import { registerConfirmDialog } from './confirm';

const tones = {
  primary: { Icon: PackageCheck, icon: 'bg-teal-50 text-[#0D9488]', button: 'bg-[#0D9488] hover:bg-[#0F766E]' },
  danger: { Icon: AlertTriangle, icon: 'bg-rose-100 text-rose-600', button: 'bg-rose-600 hover:bg-rose-700' },
};

/** The app's replacement for window.confirm; opened with confirmAction(). */
export default function ConfirmDialog() {
  const [request, setRequest] = useState(null);
  const dialogRef = useRef(null);

  useEffect(() => registerConfirmDialog(setRequest), []);

  // showModal keeps the dialog above every other modal and the keyboard focus inside it
  useEffect(() => {
    if (request && !dialogRef.current.open) dialogRef.current.showModal();
  }, [request]);

  if (!request) return null;

  const answer = (confirmed) => {
    request.resolve(confirmed);
    setRequest(null);
  };
  const { Icon, icon, button } = tones[request.tone] || tones.primary;

  return (
    <dialog ref={dialogRef} onClose={() => answer(false)} aria-labelledby="confirm-title" aria-describedby="confirm-message"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-2xl backdrop:bg-slate-900/60">
      <div className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full ${icon}`}>
        <Icon className="h-6 w-6" />
      </div>
      <h2 id="confirm-title" className="text-lg font-extrabold text-slate-900">{request.title}</h2>
      <p id="confirm-message" className="mt-1 break-words text-sm text-slate-500">{request.message}</p>
      <div className="mt-6 flex gap-3">
        <button type="button" onClick={() => answer(false)}
          className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
          Cancel
        </button>
        <button type="button" onClick={() => answer(true)}
          className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-bold text-white ${button}`}>
          {request.confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
