import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import Footer from '../../components/layout/Footer';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  UserRound,
} from 'lucide-react';

export default function LoginPage() {
  const { login, completePasswordChange } = useAuth();
  const [view, setView] = useState('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [temporaryPassword, setTemporaryPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const data = await login(identifier.trim(), password);
      if (data.mustChangePassword) {
        setTemporaryPassword(password);
        setNewPassword('');
        setConfirmPassword('');
        setView('change');
        toast.success('Temporary password accepted. Create a new password.');
      } else {
        toast.success('Signed in successfully!');
      }
    } catch (err) {
      console.error('Login error:', err);
      toast.error(err.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await authService.forgotPassword(identifier.trim());
      setView('reset');
      toast.success('If the account is eligible, a reset code has been sent to its registered email.');
    } catch (err) {
      console.error('Forgot password error:', err);
      toast.error(err.message || 'Unable to request a password reset.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('The passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await authService.resetPassword({
        username: identifier.trim(),
        code: resetCode.trim(),
        newPassword,
      });
      setPassword('');
      setResetCode('');
      setNewPassword('');
      setConfirmPassword('');
      setView('login');
      toast.success('Password changed. Sign in with your new password.');
    } catch (err) {
      console.error('Reset password error:', err);
      toast.error(err.message || 'Unable to reset the password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('The passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await completePasswordChange({
        currentPassword: temporaryPassword,
        newPassword,
        confirmPassword,
      });
      toast.success('Password updated successfully.');
    } catch (err) {
      console.error('Change password error:', err);
      toast.error(err.message || 'Unable to change the password.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetToLogin = () => {
    setView('login');
    setResetCode('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const isLogin = view === 'login';
  const isForgot = view === 'forgot';
  const isReset = view === 'reset';
  const isChange = view === 'change';
  return (
    <main className="min-h-screen min-h-dvh bg-[#eef3f3] px-3 py-4 sm:px-6 lg:px-10">
      <div className="mx-auto flex min-h-[calc(100vh-32px)] min-h-[calc(100dvh-32px)] max-w-6xl items-center justify-center">
        <section className="grid w-full overflow-hidden rounded-2xl sm:rounded-[28px] border border-slate-200/80 bg-white shadow-[0_24px_70px_-30px_rgba(15,118,110,0.35)] lg:grid-cols-[1.08fr_0.92fr]">
          <div className="relative hidden min-h-[660px] flex-col justify-between overflow-hidden bg-[#0D9488] p-10 text-white lg:flex">
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border-[44px] border-white/10" />
            <div className="absolute bottom-[-180px] left-[-180px] h-[420px] w-[420px] rounded-full border-[70px] border-[#115e59]/30" />
            <div className="relative">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#0D9488] shadow-lg">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-lg font-black tracking-tight">TradeSphere</p>
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-teal-100">CRM Platform</p>
                </div>
              </div>
            </div>
            <div className="relative max-w-md">
              <p className="mb-5 text-xs font-bold uppercase tracking-[0.25em] text-teal-100">Secure enterprise access</p>
              <h1 className="text-4xl font-black leading-[1.08] tracking-tight">
                Your workday,<br />connected.
              </h1>
              <p className="mt-5 max-w-sm text-sm leading-6 text-teal-50">
                Manage customers, field activity and sales operations from one secure workspace.
              </p>
            </div>
            <div className="relative flex items-center gap-3 text-xs font-semibold text-teal-100">
              <CheckCircle2 className="h-4 w-4" />
              Protected account access
            </div>
          </div>

          <div className="flex min-h-[520px] sm:min-h-[620px] flex-col justify-center px-5 py-8 sm:px-12 lg:px-14">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0D9488] text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="font-black text-slate-900">TradeSphere</p>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">CRM Platform</p>
              </div>
            </div>

            {(isForgot || isReset) && (
              <button type="button" onClick={resetToLogin} className="mb-6 flex w-fit items-center gap-2 text-xs font-bold text-slate-500 transition hover:text-[#0D9488]">
                <ArrowLeft className="h-4 w-4" />
                Back to sign in
              </button>
            )}

            {isChange && (
              <button type="button" onClick={resetToLogin} className="mb-6 flex w-fit items-center gap-2 text-xs font-bold text-slate-500 transition hover:text-[#0D9488]">
                <ArrowLeft className="h-4 w-4" />
                Back to sign in
              </button>
            )}

            {isLogin && (
              <>
                <div className="mb-6 sm:mb-7">
                  <p className="mb-1.5 sm:mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#0D9488]">Welcome back</p>
                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">Sign in to TradeSphere</h2>
                  <p className="mt-1.5 sm:mt-2 text-sm text-slate-500">Sign in with your username or registered email address.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <label className="block">
                    <span className="mb-2 block text-xs font-bold text-slate-700">Username or email address</span>
                    <div className="relative">
                      <UserRound className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input type="text" required autoComplete="username" value={identifier} onChange={(e) => setIdentifier(e.target.value)}
                        placeholder="Enter username or email address"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:ring-4 focus:ring-[#0D9488]/10" />
                    </div>
                  </label>

                  <label className="block">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700">Password</span>
                      <button type="button" onClick={() => setView('forgot')} className="text-xs font-bold text-[#0D9488] hover:text-[#0F766E]">
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input type={showPassword ? 'text' : 'password'} required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password from your email"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-12 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:ring-4 focus:ring-[#0D9488]/10" />
                      <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </label>

                  <button type="submit" disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-5 py-3.5 text-sm font-black text-white shadow-lg shadow-teal-700/20 transition hover:bg-[#0F766E] disabled:cursor-not-allowed disabled:opacity-70">
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                    {submitting ? 'Signing in...' : 'Sign in'}
                  </button>
                </form>
              </>
            )}

            {isForgot && (
              <>
                <div className="mb-7">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e7f5f2] text-[#0D9488]">
                    <Mail className="h-5 w-5" />
                  </div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#0D9488]">Account recovery</p>
                  <h2 className="text-3xl font-black tracking-tight text-slate-900">Reset your password</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-500">Enter your username or mobile number. If the account is eligible, a 6-digit reset code will be sent to its registered email.</p>
                </div>
                <form onSubmit={handleForgotPassword} className="space-y-5">
                  <label className="block">
                    <span className="mb-2 block text-xs font-bold text-slate-700">Username or mobile number</span>
                    <div className="relative">
                      <UserRound className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input type="text" required value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="Enter username or mobile number"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm font-medium outline-none transition focus:border-[#0D9488] focus:bg-white focus:ring-4 focus:ring-[#0D9488]/10" />
                    </div>
                  </label>
                  <button type="submit" disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-5 py-3.5 text-sm font-black text-white shadow-lg shadow-teal-700/20 transition hover:bg-[#0F766E] disabled:opacity-70">
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                    {submitting ? 'Sending code...' : 'Send reset code'}
                  </button>
                </form>
              </>
            )}

            {isReset && (
              <>
                <div className="mb-7">
                  <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#0D9488]">Check your email</p>
                  <h2 className="text-3xl font-black tracking-tight text-slate-900">Create a new password</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-500">Enter the 6-digit code received by email for <span className="font-bold text-slate-700">{identifier}</span>.</p>
                </div>
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <label className="block">
                    <span className="mb-2 block text-xs font-bold text-slate-700">Reset code</span>
                    <input type="text" inputMode="numeric" autoComplete="one-time-code" required maxLength={6} pattern="[0-9]{6}" value={resetCode} onChange={(e) => setResetCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="000000" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-center text-xl font-black tracking-[0.35em] text-slate-900 outline-none focus:border-[#0D9488] focus:bg-white focus:ring-4 focus:ring-[#0D9488]/10" />
                  </label>
                  <PasswordFields newPassword={newPassword} setNewPassword={setNewPassword} confirmPassword={confirmPassword} setConfirmPassword={setConfirmPassword} />
                  <button type="submit" disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-5 py-3.5 text-sm font-black text-white shadow-lg shadow-teal-700/20 transition hover:bg-[#0F766E] disabled:opacity-70">
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                    {submitting ? 'Updating password...' : 'Reset password'}
                  </button>
                </form>
              </>
            )}

            {isChange && (
              <>
                <div className="mb-7">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e7f5f2] text-[#0D9488]">
                    <KeyRound className="h-5 w-5" />
                  </div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#0D9488]">One-time setup</p>
                  <h2 className="text-3xl font-black tracking-tight text-slate-900">Set a new password</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-500">Your temporary password is valid only until you create a permanent password.</p>
                </div>
                <form onSubmit={handleChangePassword} className="space-y-4">
                  <PasswordFields newPassword={newPassword} setNewPassword={setNewPassword} confirmPassword={confirmPassword} setConfirmPassword={setConfirmPassword} />
                  <button type="submit" disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-5 py-3.5 text-sm font-black text-white shadow-lg shadow-teal-700/20 transition hover:bg-[#0F766E] disabled:opacity-70">
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                    {submitting ? 'Saving password...' : 'Save and continue'}
                  </button>
                </form>
              </>
            )}
          </div>
        </section>
      </div>
      <Footer />
    </main>
  );
}

function PasswordFields({ newPassword, setNewPassword, confirmPassword, setConfirmPassword }) {
  return (
    <>
      <label className="block">
        <span className="mb-2 block text-xs font-bold text-slate-700">New password</span>
        <input type="password" required minLength={8} maxLength={64} autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
          placeholder="Enter a strong password"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-medium outline-none transition focus:border-[#0D9488] focus:bg-white focus:ring-4 focus:ring-[#0D9488]/10" />
      </label>
      <label className="block">
        <span className="mb-2 block text-xs font-bold text-slate-700">Confirm password</span>
        <input type="password" required minLength={8} maxLength={64} autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Enter the password again"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-medium outline-none transition focus:border-[#0D9488] focus:bg-white focus:ring-4 focus:ring-[#0D9488]/10" />
      </label>
      <p className="text-[11px] leading-5 text-slate-400">
        Use 8–64 characters with at least one uppercase letter, one lowercase letter and one number.
      </p>
    </>
  );
}
