import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Footer from '../../components/layout/Footer';
import { Mail, Lock, Eye, EyeOff, Globe, ShieldCheck, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const [userNameOrEmail, setUserNameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      await login(userNameOrEmail.trim(), password.trim());
    } catch (err) {
      console.error('Login error:', err);
      setErrorMsg(err.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F6F9] flex flex-col justify-between items-center p-4">
      {/* Top Spacer */}
      <div className="w-full h-2"></div>

      {/* Main Login Card */}
      <div className="w-full max-w-[420px] my-auto">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden">
          
          {/* Header */}
          <div className="pt-8 px-8 pb-6 text-center">
            {/* Custom Brand Logo Box */}
            <div className="w-14 h-14 bg-[#E6F4F1] border border-[#BBE3DC] rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
              <Globe className="w-7 h-7 text-[#0D9488]" />
            </div>

            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">TradeSphere</h1>
            <p className="text-[11px] font-semibold text-slate-400 tracking-widest uppercase mt-1">
              Enterprise Intelligence Gateway
            </p>
          </div>

          {/* Form Area */}
          <div className="px-8 pb-8">
            {errorMsg && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                <span className="font-medium">{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email / Username Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 text-left">
                  Email Address
                </label>
                <div className="relative flex items-center">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none shrink-0" />
                  <input
                    type="text"
                    required
                    value={userNameOrEmail}
                    onChange={(e) => setUserNameOrEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:border-[#0D9488] transition-all"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700 text-left">
                    Password
                  </label>
                  <a
                    href="#forgot"
                    onClick={(e) => {
                      e.preventDefault();
                      alert('Password reset link sent to your registered manager.');
                    }}
                    className="text-xs font-semibold text-[#0D9488] hover:text-[#0F766E] transition-colors"
                  >
                    Forgot password?
                  </a>
                </div>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none shrink-0" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:border-[#0D9488] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4 shrink-0" />
                    ) : (
                      <Eye className="w-4 h-4 shrink-0" />
                    )}
                  </button>
                </div>
              </div>

              {/* Keep me signed in Checkbox */}
              <div className="flex items-center pt-1">
                <input
                  id="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 text-[#0D9488] border-slate-300 rounded focus:ring-[#0D9488] cursor-pointer"
                />
                <label htmlFor="remember-me" className="ml-2 text-xs font-medium text-slate-600 cursor-pointer">
                  Keep me signed in for 30 days
                </label>
              </div>

              {/* Sign In Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-2 py-3 bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold text-sm rounded-xl shadow-md hover:shadow-lg flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed active:scale-[0.99]"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </>
                )}
              </button>
            </form>

            {/* Divider OR */}
            <div className="relative flex py-4 items-center">
              <div className="flex-grow border-t border-slate-200"></div>
              <span className="flex-shrink mx-3 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                OR
              </span>
              <div className="flex-grow border-t border-slate-200"></div>
            </div>

            {/* Single Sign-On (SSO) Button */}
            <button
              type="button"
              onClick={() => alert('Single Sign-On (SSO) is enabled via Enterprise SAML/OAuth.')}
              className="w-full py-2.5 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
            >
              <ShieldCheck className="w-4 h-4 text-slate-500 shrink-0" />
              <span>Single Sign-On (SSO)</span>
            </button>
          </div>

          {/* Bottom Card Footer */}
          <div className="bg-slate-50 border-t border-slate-100 py-3.5 px-6 text-center text-xs text-slate-500 font-medium">
            Don't have an account?{' '}
            <a
              href="#admin"
              onClick={(e) => {
                e.preventDefault();
                alert('Please contact your TradeSphere CRM administrator to provision your account.');
              }}
              className="font-semibold text-[#0D9488] hover:underline cursor-pointer"
            >
              Contact your administrator
            </a>
          </div>
        </div>
      </div>

      {/* Page Footer */}
      <Footer />
    </div>
  );
}
