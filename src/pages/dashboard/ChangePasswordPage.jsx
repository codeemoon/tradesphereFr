import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Eye, EyeOff, KeyRound, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/ui/PageHeader';

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,64}$/;

export default function ChangePasswordPage() {
  const navigate = useNavigate();
  const { completePasswordChange, logout } = useAuth();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const newPasswordValid = PASSWORD_REGEX.test(newPassword);
  const passwordsMatch = newPassword === confirmPassword && confirmPassword.length > 0;
  const canSubmit = currentPassword.length > 0 && newPasswordValid && passwordsMatch && !submitting;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    if (newPassword !== confirmPassword) {
      toast.error('New password and confirm password do not match.');
      return;
    }
    if (!PASSWORD_REGEX.test(newPassword)) {
      toast.error('Password must be 8–64 characters with an uppercase letter, a lowercase letter and a digit.');
      return;
    }

    setSubmitting(true);
    try {
      await completePasswordChange({ currentPassword, newPassword, confirmPassword });
      toast.success('Password changed successfully! You have been signed in with your new credentials.');
      navigate('/profile');
    } catch (err) {
      const msg = err.message || 'Unable to change password.';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  function PasswordInput({ label, icon: Icon, value, onChange, show, onToggle, placeholder, id }) {
    return (
      <div>
        <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-700">{label}</label>
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            <Icon className="h-4 w-4" />
          </span>
          <input
            id={id}
            type={show ? 'text' : 'password'}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-11 text-sm font-medium text-slate-800 shadow-sm transition placeholder:text-slate-400 focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
          />
          <button
            type="button"
            onClick={onToggle}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
            tabIndex={-1}
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-5 lg:p-8 scrollbar-thin">
      <div className="mx-auto max-w-lg">
        <PageHeader
          title="Change Password"
          subtitle="After changing, all your sessions will be signed out and you will be signed in with the new password."
          actions={
            <button type="button" onClick={() => navigate('/profile')}
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-white/25">
              <ArrowLeft className="h-4 w-4" /> Back to Profile
            </button>
          }
        />

        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0D9488]/10 text-[#0D9488]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-700">Enter your credentials below</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <PasswordInput
              id="current-password"
              label="Current Password"
              icon={Lock}
              value={currentPassword}
              onChange={setCurrentPassword}
              show={showCurrent}
              onToggle={() => setShowCurrent((v) => !v)}
              placeholder="Enter your current password"
            />

            <PasswordInput
              id="new-password"
              label="New Password"
              icon={KeyRound}
              value={newPassword}
              onChange={setNewPassword}
              show={showNew}
              onToggle={() => setShowNew((v) => !v)}
              placeholder="Enter new password"
            />

            {newPassword.length > 0 && !newPasswordValid && (
              <p className="text-xs font-medium text-amber-600">
                Must be 8–64 characters with at least one uppercase, one lowercase and one digit.
              </p>
            )}
            {newPassword.length > 0 && newPasswordValid && (
              <p className="text-xs font-medium text-emerald-600">Password strength: Valid</p>
            )}

            <PasswordInput
              id="confirm-password"
              label="Confirm New Password"
              icon={KeyRound}
              value={confirmPassword}
              onChange={setConfirmPassword}
              show={showConfirm}
              onToggle={() => setShowConfirm((v) => !v)}
              placeholder="Re-enter new password"
            />

            {confirmPassword.length > 0 && !passwordsMatch && (
              <p className="text-xs font-medium text-rose-600">Passwords do not match.</p>
            )}
            {passwordsMatch && (
              <p className="text-xs font-medium text-emerald-600">Passwords match.</p>
            )}

            <button
              type="submit"
              disabled={!canSubmit}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#0B8278] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Changing...
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" /> Change Password
                </>
              )}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
