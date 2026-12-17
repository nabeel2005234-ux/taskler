import React, { useState, useEffect } from 'react';
import {
  X,
  Mail,
  Lock,
  User,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { signInAccount, signUpAccount, signInDemoAccount, signInWithGoogle } from '../api';
import type { UserProfile } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'login' | 'signup';
  onClose: () => void;
  onAuthSuccess: (user: UserProfile) => Promise<void> | void;
}

function GoogleMarkIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

const PRESET_GOOGLE_ACCOUNTS = [
  {
    name: 'Alex Hunter',
    email: 'alex.hunter@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
  }
];

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode = 'login',
  onClose,
  onAuthSuccess
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [googleStepOpen, setGoogleStepOpen] = useState(false);
  const [googleName, setGoogleName] = useState('');
  const [googleEmail, setGoogleEmail] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setGoogleStepOpen(false);
      setError(null);
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'signup') {
      if (name.trim().length < 2) {
        setError('Please enter your full name (at least 2 characters).');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await signInAccount({ email, password })
          : await signUpAccount({ name, email, password });

      await onAuthSuccess(res.user);
      setPassword('');
      setConfirmPassword('');
      onClose();
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleContinue = async (gName: string, gEmail: string, avatar?: string) => {
    setError(null);
    setLoading(true);
    try {
      const res = await signInWithGoogle({
        name: gName,
        email: gEmail,
        avatar_url: avatar
      });
      await onAuthSuccess(res.user);
      setGoogleStepOpen(false);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSignIn = async () => {
    setError(null);
    setDemoLoading(true);
    try {
      const res = await signInDemoAccount();
      await onAuthSuccess(res.user);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Demo sign-in failed.');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 backdrop-blur-sm p-4 animate-fadeIn">
      <div className="relative w-full max-w-[460px] bg-white rounded-[24px] shadow-[0_24px_60px_rgba(0,0,0,0.28)] border border-[#E5E5E5] overflow-hidden">
        {/* Header */}
        <div className="px-7 pt-7 pb-5 border-b border-[#EFEFEF] flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#1428A0]">
                Taskler Account
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F4F5F6] text-[#555555]">
                <ShieldCheck className="h-3 w-3 text-[#1428A0]" />
                Encrypted
              </span>
            </div>
            <h2 className="text-2xl font-bold text-black tracking-tight mt-1.5">
              {googleStepOpen
                ? 'Choose a Google account'
                : mode === 'login'
                ? 'Sign in to Taskler'
                : 'Create your Taskler ID'}
            </h2>
            <p className="text-xs text-[#555555] mt-1">
              {googleStepOpen
                ? 'Continue to TASKLER.AI with your Google profile'
                : mode === 'login'
                ? 'Access your roadmaps, daily focus streaks, and TasklerAI Copilot.'
                : 'Start building guided workflows with synced SQLite persistence.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close authentication modal"
            className="p-2 rounded-full hover:bg-[#F7F7F7] text-[#555555] hover:text-black transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Google Account Chooser View */}
        {googleStepOpen ? (
          <div className="p-7 space-y-5">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                {error}
              </div>
            )}

            <div className="space-y-2.5">
              {PRESET_GOOGLE_ACCOUNTS.map((acct) => (
                <button
                  key={acct.email}
                  type="button"
                  disabled={loading}
                  onClick={() => handleGoogleContinue(acct.name, acct.email, acct.avatar)}
                  className="w-full p-3.5 rounded-2xl border border-[#E5E5E5] hover:border-black hover:bg-[#F7F7F7] flex items-center justify-between gap-3 transition-all cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={acct.avatar}
                      alt={acct.name}
                      className="h-10 w-10 rounded-full object-cover border border-black/10 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-black truncate">{acct.name}</div>
                      <div className="text-xs text-[#555555] truncate">{acct.email}</div>
                    </div>
                  </div>
                  <GoogleMarkIcon />
                </button>
              ))}
            </div>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-[#E8E8E8]" />
              <span className="flex-shrink mx-3 text-[11px] text-[#757575] font-medium">
                or enter another Google account
              </span>
              <div className="flex-grow border-t border-[#E8E8E8]" />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleGoogleContinue(googleName, googleEmail);
              }}
              className="space-y-3"
            >
              <input
                type="text"
                required
                value={googleName}
                onChange={(e) => setGoogleName(e.target.value)}
                placeholder="Your Full Name"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7F7F7] border border-[#E2E2E2] focus:bg-white focus:border-black text-sm text-black placeholder-[#999999] focus:outline-none"
              />
              <input
                type="email"
                required
                value={googleEmail}
                onChange={(e) => setGoogleEmail(e.target.value)}
                placeholder="yourname@gmail.com"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7F7F7] border border-[#E2E2E2] focus:bg-white focus:border-black text-sm text-black placeholder-[#999999] focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-full bg-black hover:bg-zinc-800 disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleMarkIcon />}
                <span>{loading ? 'Signing in...' : 'Continue with Google'}</span>
              </button>
            </form>

            <button
              type="button"
              onClick={() => {
                setGoogleStepOpen(false);
                setError(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#555555] hover:text-black cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Email Sign In</span>
            </button>
          </div>
        ) : (
          <>
            {/* Mode Switcher Tabs */}
            <div className="px-7 pt-5">
              <div className="grid grid-cols-2 p-1 rounded-full bg-[#F4F4F4] border border-[#E5E5E5]">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                  }}
                  className={`py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    mode === 'login' ? 'bg-black text-white shadow-sm' : 'text-[#555555] hover:text-black'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError(null);
                  }}
                  className={`py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    mode === 'signup' ? 'bg-black text-white shadow-sm' : 'text-[#555555] hover:text-black'
                  }`}
                >
                  Sign Up
                </button>
              </div>
            </div>

            {/* Continue with Google Primary Social Option */}
            <div className="px-7 pt-4">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setGoogleStepOpen(true);
                }}
                disabled={loading || demoLoading}
                className="w-full py-2.5 px-4 rounded-full bg-white hover:bg-[#F7F7F7] border border-[#D4D4D4] hover:border-black text-black text-xs sm:text-sm font-bold flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-xs"
              >
                <GoogleMarkIcon />
                <span>Continue with Google</span>
              </button>

              <div className="relative flex py-3 items-center">
                <div className="flex-grow border-t border-[#E8E8E8]" />
                <span className="flex-shrink mx-3 text-[11px] text-[#757575] font-medium">
                  or continue with email
                </span>
                <div className="flex-grow border-t border-[#E8E8E8]" />
              </div>
            </div>

            {/* Email/Password Form Body */}
            <form onSubmit={handleSubmit} className="px-7 pb-7 space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                  {error}
                </div>
              )}

              {mode === 'signup' && (
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="h-4 w-4 text-[#757575] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Hunter"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F7F7] border border-[#E2E2E2] focus:bg-white focus:border-black text-sm text-black placeholder-[#999999] focus:outline-none transition-all"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-[#757575] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F7F7] border border-[#E2E2E2] focus:bg-white focus:border-black text-sm text-black placeholder-[#999999] focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-[#757575] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'signup' ? 'At least 6 characters' : 'Enter your password'}
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#F7F7F7] border border-[#E2E2E2] focus:bg-white focus:border-black text-sm text-black placeholder-[#999999] focus:outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#757575] hover:text-black cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {mode === 'signup' && (
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="h-4 w-4 text-[#757575] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F7F7] border border-[#E2E2E2] focus:bg-white focus:border-black text-sm text-black placeholder-[#999999] focus:outline-none transition-all"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || demoLoading}
                className="w-full py-3 rounded-full bg-black hover:bg-[#1E1E1E] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{mode === 'login' ? 'Signing in...' : 'Creating account...'}</span>
                  </>
                ) : (
                  <>
                    <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDemoSignIn}
                disabled={loading || demoLoading}
                className="w-full py-2.5 rounded-full border border-[#D4D4D4] text-black hover:bg-[#F7F7F7] text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {demoLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5 text-[#1428A0]" />
                )}
                <span>Continue with Demo Workspace (alex@taskler.app)</span>
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
