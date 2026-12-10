import React, { useState, useEffect } from 'react';
import { Lock, User, Mail, ShieldCheck, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import RisslyLogo from './RisslyLogo.jsx';
import { api } from '../api/client.js';
import { useI18n, SUPPORTED_LANGUAGES } from '../i18n/index.jsx';

export default function AuthPage({
  hasUsers,
  googleEnabled,
  registrationOpen = true,
  registrationMode,
  onAuthenticated,
}) {
  const effectiveMode = registrationMode || (registrationOpen ? 'open' : 'approval');
  const isClosedForever = hasUsers && effectiveMode === 'closed';
  const isClosedRegistration = hasUsers && effectiveMode === 'approval';

  const { lang, setLang, t } = useI18n();
  const [mode, setMode] = useState(
    !hasUsers ? 'register' : isClosedForever ? 'login' : 'login'
  );
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pendingMsg, setPendingMsg] = useState('');
  const [googleNotice, setGoogleNotice] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  useEffect(() => {
    if (isClosedForever && mode !== 'login') {
      setMode('login');
    }
  }, [isClosedForever, mode]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('auth_pending') === '1') {
      setPendingMsg(t('auth.requestSubmitted'));
      window.history.replaceState({}, '', window.location.pathname);
    } else if (params.get('auth_closed') === '1') {
      setError(t('auth.registrationClosed'));
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [t]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setPendingMsg('');
    try {
      const res =
        mode === 'register'
          ? await api.register({ username, email, password })
          : await api.login({ username, password, rememberMe });
      if (res?.pending) {
        setPendingMsg(t('auth.requestSubmitted'));
        setUsername('');
        setEmail('');
        setPassword('');
        return;
      }
      onAuthenticated(res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleClick = () => {
    if (googleEnabled) {
      window.location.href = rememberMe
        ? '/api/auth/google?remember=1'
        : '/api/auth/google';
    } else {
      setGoogleNotice(true);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 via-orange-50/30 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl p-7 sm:p-8 space-y-6">
        {/* Large Rissly Logo & Brand */}
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <RisslyLogo size={76} className="shadow-lg shadow-orange-500/25 rounded-2xl" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Rissly
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t('app.tagline')}
            </p>
          </div>
        </div>

        {/* Mode Switcher (hidden when registration is completely closed) */}
        {!isClosedForever && (
          <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-medium">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
                setPendingMsg('');
              }}
              className={`py-2 rounded-lg transition cursor-pointer ${
                mode === 'login'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {t('auth.signIn')}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
                setPendingMsg('');
              }}
              className={`py-2 rounded-lg transition cursor-pointer ${
                mode === 'register'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {isClosedRegistration ? t('auth.requestAccess') : t('auth.register')}
            </button>
          </div>
        )}

        {!hasUsers && mode === 'register' && (
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/70 text-xs text-amber-800 dark:text-amber-300">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
            <span>{t('auth.firstUserAdmin')}</span>
          </div>
        )}

        {isClosedRegistration && mode === 'register' && !pendingMsg && (
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/70 text-xs text-amber-800 dark:text-amber-300">
            <Clock className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
            <span>{t('auth.registrationApprovalRequired')}</span>
          </div>
        )}

        {/* Local Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {mode === 'login' ? t('auth.usernameOrEmail') : t('auth.username')}
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoFocus
                placeholder={t('auth.usernamePlaceholder')}
                className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          {mode === 'register' && (
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {t('auth.emailOptional')}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {t('auth.password')}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={mode === 'register' ? 6 : 1}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          {mode === 'login' && (
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-300 dark:border-slate-700 text-orange-500 focus:ring-orange-500 cursor-pointer"
              />
              <span>{t('auth.rememberMe7Days')}</span>
            </label>
          )}

          {pendingMsg && (
            <div className="flex items-start gap-2 p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{pendingMsg}</span>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-xs text-rose-600 dark:text-rose-400">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm shadow-sm shadow-orange-500/20 transition cursor-pointer disabled:opacity-60"
          >
            {loading
              ? t('auth.submitting')
              : mode === 'register'
                ? isClosedRegistration
                  ? t('auth.submitRequest')
                  : t('auth.createAccount')
                : t('auth.signIn')}
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex items-center justify-center">
          <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
          <span className="px-3 text-[11px] uppercase tracking-wider text-slate-400 bg-white dark:bg-slate-900 shrink-0">
            {t('auth.or')}
          </span>
          <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
        </div>

        {/* Google Account Button */}
        <button
          type="button"
          onClick={handleGoogleClick}
          className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/70 text-sm font-medium text-slate-700 dark:text-slate-200 transition cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          {t('auth.continueWithGoogle')}
        </button>

        {googleNotice && (
          <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-300">
            {t('auth.googleNotConfigured')}
          </div>
        )}

        {/* Language selector at bottom */}
        <div className="flex justify-center pt-1">
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            className="text-xs px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent text-slate-500 dark:text-slate-400 focus:outline-none"
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
