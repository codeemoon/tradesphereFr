import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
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
  UserRound,
  Shield,
  BarChart3,
  Users,
  Globe,
  Zap,
  TrendingUp,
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

  const features = [
    { icon: BarChart3, title: 'Real-time Analytics', desc: 'Track sales performance and field activity live' },
    { icon: Users, title: 'Team Management', desc: 'Manage your entire sales hierarchy in one place' },
    { icon: Globe, title: 'Territory Control', desc: 'Geo-mapped territories with beat-level planning' },
    { icon: TrendingUp, title: 'Growth Insights', desc: 'AI-powered insights to accelerate revenue' },
  ];

  return (
    <main className="min-h-screen min-h-dvh bg-gradient-to-br from-slate-50 via-teal-50/30 to-slate-100">
      <div className="flex min-h-screen min-h-dvh">

        {/* ───── Left Brand Panel (desktop only) ───── */}
        <div className="relative hidden w-[52%] overflow-hidden bg-gradient-to-br from-[#0D9488] via-[#0F766E] to-[#115E59] lg:flex lg:flex-col lg:justify-between">
          {/* Subtle grid pattern */}
          <div className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}
          />
          {/* Decorative shapes */}
          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-white/[0.04]" />
          <div className="absolute -bottom-48 -left-48 h-[500px] w-[500px] rounded-full bg-[#115E59]/40" />
          <div className="absolute right-16 bottom-48 h-32 w-32 rounded-2xl rotate-12 border border-white/10" />
          <div className="absolute left-20 top-1/3 h-20 w-20 rounded-full border border-white/[0.06]" />

          <div className="relative z-10 flex flex-1 flex-col justify-between p-10 xl:p-14">
            {/* Logo */}
            <div>
              <img src="/icons/Tradesphere-logo-white.png" alt="TradeSphere" className="h-9 xl:h-10" />
            </div>

            {/* Hero text */}
            <div className="max-w-lg">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-teal-100 backdrop-blur-sm">
                <Zap className="h-3.5 w-3.5" />
                Enterprise CRM Platform
              </div>
              <h1 className="text-[2.75rem] xl:text-5xl font-black leading-[1.08] tracking-tight text-white">
                Empower your<br />
                <span className="text-teal-200">sales force.</span>
              </h1>
              <p className="mt-5 max-w-md text-[15px] leading-7 text-teal-100/80">
                Unified platform for field operations, customer management, and data-driven sales growth.
              </p>
            </div>

            {/* Feature grid */}
            <div className="grid grid-cols-2 gap-3 xl:gap-4">
              {features.map((f) => (
                <div key={f.title} className="group rounded-2xl border border-white/[0.08] bg-white/[0.05] p-4 backdrop-blur-sm transition-all hover:bg-white/[0.08] hover:border-white/[0.12]">
                  <f.icon className="mb-2.5 h-5 w-5 text-teal-300" />
                  <p className="text-sm font-bold text-white">{f.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-teal-200/70">{f.desc}</p>
                </div>
              ))}
            </div>

            {/* Footer trust */}
            <div className="flex items-center gap-6 pt-2">
              <div className="flex items-center gap-2 text-xs font-medium text-teal-200/60">
                <Shield className="h-3.5 w-3.5" />
                256-bit encryption
              </div>
              <div className="h-3 w-px bg-teal-200/20" />
              <div className="text-xs font-medium text-teal-200/60">
                SOC 2 Compliant
              </div>
              <div className="h-3 w-px bg-teal-200/20" />
              <div className="text-xs font-medium text-teal-200/60">
                99.9% Uptime
              </div>
            </div>
          </div>
        </div>

        {/* ───── Right Form Panel ───── */}
        <div className="flex flex-1 flex-col">
          {/* Mobile logo bar */}
          <div className="flex items-center justify-between border-b border-slate-200/60 px-5 py-4 sm:px-8 lg:hidden">
            <img src="/icons/Tradesphere-logo-primary.png" alt="TradeSphere" className="h-8" />
            <span className="rounded-full bg-teal-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#0D9488]">Enterprise</span>
          </div>

          <div className="flex flex-1 items-center justify-center px-5 py-8 sm:px-10 lg:px-16 xl:px-24">
            <div className="w-full max-w-[420px]">

              {(isForgot || isReset || isChange) && (
                <button type="button" onClick={resetToLogin} className="mb-8 flex items-center gap-2 text-xs font-semibold text-slate-400 transition hover:text-[#0D9488] group">
                  <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
                  Back to sign in
                </button>
              )}

              {/* ── Sign In ── */}
              {isLogin && (
                <>
                  <div className="mb-8">
                    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0D9488] to-[#0F766E] shadow-lg shadow-teal-600/20">
                      <Lock className="h-5 w-5 text-white" />
                    </div>
                    <h2 className="text-[1.65rem] sm:text-3xl font-extrabold tracking-tight text-slate-900">
                      Welcome back
                    </h2>
                    <p className="mt-2 text-sm text-slate-500">
                      Sign in to your TradeSphere account
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-600">Username</label>
                      <div className="relative">
                        <UserRound className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                        <input
                          type="text" required autoComplete="username"
                          value={identifier} onChange={(e) => setIdentifier(e.target.value)}
                          placeholder="Enter your username"
                          className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-[#0D9488] focus:ring-4 focus:ring-[#0D9488]/8 focus:shadow-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="mb-2 flex items-center justify-between">
                        <label className="text-xs font-semibold text-slate-600">Password</label>
                        <button type="button" onClick={() => setView('forgot')} className="text-xs font-semibold text-[#0D9488] transition hover:text-[#0F766E]">
                          Forgot password?
                        </button>
                      </div>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                        <input
                          type={showPassword ? 'text' : 'password'} required autoComplete="current-password"
                          value={password} onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-12 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-[#0D9488] focus:ring-4 focus:ring-[#0D9488]/8 focus:shadow-sm"
                        />
                        <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'}
                          onClick={() => setShowPassword((v) => !v)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600">
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <button type="submit" disabled={submitting}
                      className="group relative flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0F766E] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-teal-700/25 transition-all hover:shadow-xl hover:shadow-teal-700/30 hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:shadow-lg">
                      <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                      {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                      {submitting ? 'Signing in...' : 'Sign in'}
                    </button>
                  </form>

                  {/* Trust indicators */}
                  <div className="mt-8 flex items-center justify-center gap-5 border-t border-slate-100 pt-6">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                      <Shield className="h-3.5 w-3.5 text-slate-300" />
                      Secure login
                    </div>
                    <div className="h-3 w-px bg-slate-200" />
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                      <CheckCircle2 className="h-3.5 w-3.5 text-slate-300" />
                      Encrypted
                    </div>
                  </div>
                </>
              )}

              {/* ── Forgot Password ── */}
              {isForgot && (
                <>
                  <div className="mb-8">
                    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-amber-500/20">
                      <Mail className="h-5 w-5 text-white" />
                    </div>
                    <h2 className="text-[1.65rem] sm:text-3xl font-extrabold tracking-tight text-slate-900">
                      Reset password
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-500">
                      Enter your username. If the account is eligible, a 6-digit code will be sent to its registered email.
                    </p>
                  </div>
                  <form onSubmit={handleForgotPassword} className="space-y-5">
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-600">Username</label>
                      <div className="relative">
                        <UserRound className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                        <input type="text" required value={identifier} onChange={(e) => setIdentifier(e.target.value)}
                          placeholder="Enter your username"
                          className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-sm font-medium outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-[#0D9488] focus:ring-4 focus:ring-[#0D9488]/8 focus:shadow-sm"
                        />
                      </div>
                    </div>
                    <button type="submit" disabled={submitting}
                      className="group relative flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0F766E] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-teal-700/25 transition-all hover:shadow-xl hover:brightness-110 active:scale-[0.98] disabled:opacity-60">
                      {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                      {submitting ? 'Sending code...' : 'Send reset code'}
                    </button>
                  </form>
                </>
              )}

              {/* ── Reset with Code ── */}
              {isReset && (
                <>
                  <div className="mb-8">
                    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/20">
                      <KeyRound className="h-5 w-5 text-white" />
                    </div>
                    <h2 className="text-[1.65rem] sm:text-3xl font-extrabold tracking-tight text-slate-900">
                      Create new password
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-500">
                      Enter the 6-digit code sent to the email registered for <span className="font-semibold text-slate-700">{identifier}</span>.
                    </p>
                  </div>
                  <form onSubmit={handleResetPassword} className="space-y-5">
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-600">Reset code</label>
                      <input type="text" inputMode="numeric" autoComplete="one-time-code" required maxLength={6} pattern="[0-9]{6}"
                        value={resetCode} onChange={(e) => setResetCode(e.target.value.replace(/\D/g, ''))}
                        placeholder="000000"
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-center text-xl font-extrabold tracking-[0.4em] text-slate-900 outline-none transition-all hover:border-slate-300 focus:border-[#0D9488] focus:ring-4 focus:ring-[#0D9488]/8"
                      />
                    </div>
                    <PasswordFields newPassword={newPassword} setNewPassword={setNewPassword} confirmPassword={confirmPassword} setConfirmPassword={setConfirmPassword} />
                    <button type="submit" disabled={submitting}
                      className="group relative flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0F766E] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-teal-700/25 transition-all hover:shadow-xl hover:brightness-110 active:scale-[0.98] disabled:opacity-60">
                      {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                      {submitting ? 'Updating password...' : 'Reset password'}
                    </button>
                  </form>
                </>
              )}

              {/* ── Change Temp Password ── */}
              {isChange && (
                <>
                  <div className="mb-8">
                    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 shadow-lg shadow-teal-500/20">
                      <KeyRound className="h-5 w-5 text-white" />
                    </div>
                    <h2 className="text-[1.65rem] sm:text-3xl font-extrabold tracking-tight text-slate-900">
                      Set your password
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-500">
                      Your temporary password is valid only until you create a permanent one.
                    </p>
                  </div>
                  <form onSubmit={handleChangePassword} className="space-y-5">
                    <PasswordFields newPassword={newPassword} setNewPassword={setNewPassword} confirmPassword={confirmPassword} setConfirmPassword={setConfirmPassword} />
                    <button type="submit" disabled={submitting}
                      className="group relative flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0F766E] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-teal-700/25 transition-all hover:shadow-xl hover:brightness-110 active:scale-[0.98] disabled:opacity-60">
                      {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                      {submitting ? 'Saving password...' : 'Save and continue'}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-slate-100 px-5 py-4 sm:px-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
              <span>&copy; 2026 TradeSphere Enterprise Edition</span>
              <div className="flex items-center gap-4 font-medium">
                <span className="cursor-pointer transition hover:text-slate-600">Privacy</span>
                <span className="cursor-pointer transition hover:text-slate-600">Terms</span>
                <span className="cursor-pointer transition hover:text-slate-600">Help</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function PasswordFields({ newPassword, setNewPassword, confirmPassword, setConfirmPassword }) {
  return (
    <>
      <div>
        <label className="mb-2 block text-xs font-semibold text-slate-600">New password</label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
          <input type="password" required minLength={8} maxLength={64} autoComplete="new-password"
            value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Create a strong password"
            className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-sm font-medium outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-[#0D9488] focus:ring-4 focus:ring-[#0D9488]/8 focus:shadow-sm"
          />
        </div>
      </div>
      <div>
        <label className="mb-2 block text-xs font-semibold text-slate-600">Confirm password</label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
          <input type="password" required minLength={8} maxLength={64} autoComplete="new-password"
            value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm your password"
            className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-sm font-medium outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-[#0D9488] focus:ring-4 focus:ring-[#0D9488]/8 focus:shadow-sm"
          />
        </div>
      </div>
      <p className="text-[11px] leading-5 text-slate-400">
        Use 8–64 characters with at least one uppercase letter, one lowercase letter and one number.
      </p>
    </>
  );
}
