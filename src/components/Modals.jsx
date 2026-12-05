import React, { useState, useEffect } from 'react';
import {
  X,
  Rss,
  Upload,
  Download,
  Zap,
  Trash2,
  Play,
  Settings,
  Keyboard,
  Sliders,
  Palette,
  Users,
  ShieldCheck,
  LogOut,
} from 'lucide-react';
import { useI18n, SUPPORTED_LANGUAGES } from '../i18n/index.jsx';
import { api } from '../api/client.js';

const ACCENT_COLORS = [
  { id: 'orange', hex: '#f97316' },
  { id: 'blue', hex: '#3b82f6' },
  { id: 'emerald', hex: '#10b981' },
  { id: 'violet', hex: '#8b5cf6' },
  { id: 'rose', hex: '#f43f5e' },
  { id: 'teal', hex: '#14b8a6' },
  { id: 'indigo', hex: '#6366f1' },
  { id: 'amber', hex: '#f59e0b' },
];

function ModalShell({ title, icon: Icon, onClose, maxWidth = 'max-w-lg', children }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidth} bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            {Icon && <Icon className="w-5 h-5 text-orange-500" />}
            <h2 className="font-semibold text-base text-slate-900 dark:text-white">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function AddFeedModal({ folders, onClose, onSubscribed }) {
  const { t } = useI18n();
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [folderId, setFolderId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    setError('');
    try {
      await api.addFeed({
        url: url.trim(),
        title: title.trim() || undefined,
        folderId: folderId || undefined,
      });
      onSubscribed();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalShell title={t('feeds.addTitle')} icon={Rss} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {t('feeds.urlLabel')}
          </label>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={t('feeds.urlPlaceholder')}
            autoFocus
            required
            className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {t('feeds.urlHint')}
          </p>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {t('feeds.customTitleLabel')}
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t('feeds.customTitlePlaceholder')}
            className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {t('feeds.folderLabel')}
          </label>
          <select
            value={folderId}
            onChange={(e) => setFolderId(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="">{t('feeds.noFolder')}</option>
            {folders.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-xs text-rose-600 dark:text-rose-400">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {t('feeds.cancel')}
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 text-sm rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-medium disabled:opacity-60 cursor-pointer"
          >
            {loading ? t('feeds.subscribing') : t('feeds.subscribe')}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function OpmlModal({ onClose, onImported }) {
  const { t } = useI18n();
  const [xml, setXml] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setXml(text);
  };

  const handleImport = async () => {
    if (!xml.trim()) return;
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await api.importOpml(xml);
      setMessage(
        t('opml.importSuccess', { count: res.imported, total: res.totalInFile })
      );
      onImported();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalShell title={t('opml.title')} icon={Upload} onClose={onClose}>
      <div className="space-y-6">
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            {t('opml.importSection')}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('opml.importHint')}
          </p>
          <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            {t('opml.chooseFile')}
            <input
              type="file"
              accept=".opml,.xml,text/xml,application/xml"
              onChange={handleFile}
              className="hidden"
            />
          </label>
          <textarea
            rows={4}
            value={xml}
            onChange={(e) => setXml(e.target.value)}
            placeholder={t('opml.orPaste')}
            className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
          {message && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              {message}
            </p>
          )}
          {error && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
          )}
          <button
            type="button"
            onClick={handleImport}
            disabled={loading || !xml.trim()}
            className="px-4 py-2 text-sm rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-medium disabled:opacity-50 cursor-pointer"
          >
            {loading ? t('opml.importing') : t('opml.importBtn')}
          </button>
        </div>

        <hr className="border-slate-200 dark:border-slate-800" />

        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            {t('opml.exportSection')}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('opml.exportHint')}
          </p>
          <a
            href="/api/opml/export"
            download="rissly-subscriptions.opml"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white font-medium"
          >
            <Download className="w-4 h-4" />
            {t('opml.exportBtn')}
          </a>
        </div>
      </div>
    </ModalShell>
  );
}

export function RulesModal({ feeds, tags, onClose, onRulesChanged }) {
  const { t } = useI18n();
  const [rules, setRules] = useState([]);
  const [name, setName] = useState('');
  const [feedId, setFeedId] = useState('');
  const [matchField, setMatchField] = useState('any');
  const [matchOperator, setMatchOperator] = useState('contains');
  const [matchValue, setMatchValue] = useState('');
  const [actionType, setActionType] = useState('star');
  const [actionTagId, setActionTagId] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const loadRules = async () => {
    const res = await api.getRules();
    setRules(res.rules || []);
  };

  useEffect(() => {
    loadRules();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim() || !matchValue.trim()) return;
    await api.createRule({
      name: name.trim(),
      feed_id: feedId || null,
      match_field: matchField,
      match_operator: matchOperator,
      match_value: matchValue.trim(),
      action_type: actionType,
      action_tag_id: actionType === 'tag' && actionTagId ? actionTagId : null,
    });
    setName('');
    setMatchValue('');
    await loadRules();
  };

  const handleRunNow = async () => {
    const res = await api.runRules();
    setStatusMsg(t('rules.ranRules', { count: res.processed }));
    onRulesChanged();
  };

  return (
    <ModalShell
      title={t('rules.title')}
      icon={Zap}
      onClose={onClose}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-5">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {t('rules.subtitle')}
        </p>

        <form
          onSubmit={handleCreate}
          className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3"
        >
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {t('rules.createTitle')}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('rules.namePlaceholder')}
              required
              className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
            <select
              value={feedId}
              onChange={(e) => setFeedId(e.target.value)}
              className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="">{t('rules.allFeeds')}</option>
              {feeds.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.title}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <select
              value={matchField}
              onChange={(e) => setMatchField(e.target.value)}
              className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="any">{t('rules.fieldAny')}</option>
              <option value="title">{t('rules.fieldTitle')}</option>
              <option value="content">{t('rules.fieldContent')}</option>
              <option value="author">{t('rules.fieldAuthor')}</option>
            </select>
            <select
              value={matchOperator}
              onChange={(e) => setMatchOperator(e.target.value)}
              className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="contains">{t('rules.opContains')}</option>
              <option value="not_contains">{t('rules.opNotContains')}</option>
              <option value="equals">{t('rules.opEquals')}</option>
            </select>
            <input
              type="text"
              value={matchValue}
              onChange={(e) => setMatchValue(e.target.value)}
              placeholder={t('rules.valuePlaceholder')}
              required
              className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={actionType}
              onChange={(e) => setActionType(e.target.value)}
              className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="star">{t('rules.actionStar')}</option>
              <option value="mark_read">{t('rules.actionMarkRead')}</option>
              <option value="read_later">{t('rules.actionReadLater')}</option>
              <option value="tag">{t('rules.actionTag')}</option>
            </select>

            {actionType === 'tag' && (
              <select
                value={actionTagId}
                onChange={(e) => setActionTagId(e.target.value)}
                required
                className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                <option value="">--</option>
                {tags.map((tg) => (
                  <option key={tg.id} value={tg.id}>
                    {tg.name}
                  </option>
                ))}
              </select>
            )}

            <button
              type="submit"
              className="ml-auto px-4 py-1.5 text-sm rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-medium cursor-pointer"
            >
              {t('rules.addRule')}
            </button>
          </div>
        </form>

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={handleRunNow}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 text-emerald-500" />
            {t('rules.runNow')}
          </button>
          {statusMsg && (
            <span className="text-xs text-emerald-600 font-medium">{statusMsg}</span>
          )}
        </div>

        {rules.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-4">{t('rules.noRules')}</p>
        ) : (
          <div className="space-y-2">
            {rules.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={r.enabled}
                      onChange={async () => {
                        await api.toggleRule(r.id, !r.enabled);
                        loadRules();
                      }}
                      className="accent-orange-500"
                    />
                    <span className="font-medium text-sm truncate">{r.name}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">
                    {r.feed_title || t('rules.allFeeds')} • {r.match_field}{' '}
                    {r.match_operator} "{r.match_value}" → {r.action_type}
                    {r.tag_name ? ` (${r.tag_name})` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await api.deleteRule(r.id);
                    loadRules();
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </ModalShell>
  );
}

export function SettingsModal({
  settings,
  currentUser,
  onLogout,
  onProfileUpdated,
  theme,
  accentColor,
  viewMode,
  readerFont,
  readerSepia,
  hideEmpty,
  onSave,
  onClose,
}) {
  const { lang, setLang, t } = useI18n();
  const [activeTab, setActiveTab] = useState('display');
  const [localLang, setLocalLang] = useState(lang);
  const [localTheme, setLocalTheme] = useState(theme);
  const [localAccent, setLocalAccent] = useState(accentColor || 'orange');
  const [localView, setLocalView] = useState(viewMode);
  const [localFont, setLocalFont] = useState(readerFont || 'sans');
  const [localSepia, setLocalSepia] = useState(Boolean(readerSepia));
  const [localHideEmpty, setLocalHideEmpty] = useState(Boolean(hideEmpty));
  const [refreshInterval, setRefreshInterval] = useState(
    settings.refresh_interval || '15'
  );
  const [markReadOnOpen, setMarkReadOnOpen] = useState(
    settings.mark_read_on_open !== 'false'
  );
  const [saved, setSaved] = useState(false);
  const [allUsers, setAllUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [profileEmail, setProfileEmail] = useState(currentUser?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (activeTab === 'users' && currentUser?.role === 'admin') {
      setLoadingUsers(true);
      api
        .getUsers()
        .then((res) => setAllUsers(res.users || []))
        .catch(() => {})
        .finally(() => setLoadingUsers(false));
    }
  }, [activeTab, currentUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLang(localLang);
    await onSave({
      language: localLang,
      theme: localTheme,
      accent_color: localAccent,
      view_mode: localView,
      reader_font: localFont,
      reader_sepia: String(localSepia),
      hide_empty: String(localHideEmpty),
      refresh_interval: refreshInterval,
      mark_read_on_open: String(markReadOnOpen),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg('');
    setProfileErr('');
    try {
      const res = await api.updateProfile({
        email: profileEmail,
        currentPassword: currentPassword || undefined,
        newPassword: newPassword || undefined,
      });
      onProfileUpdated?.(res.user);
      setCurrentPassword('');
      setNewPassword('');
      setProfileMsg(t('settings.profileUpdated'));
      if (currentUser?.role === 'admin') {
        api.getUsers().then((r) => setAllUsers(r.users || [])).catch(() => {});
      }
      setTimeout(() => setProfileMsg(''), 3000);
    } catch (err) {
      setProfileErr(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const tabs = [
    { id: 'display', label: t('settings.tabDisplay'), icon: Palette },
    { id: 'general', label: t('settings.tabGeneral'), icon: Sliders },
    { id: 'users', label: t('settings.tabUsers'), icon: Users },
  ];

  return (
    <ModalShell title={t('settings.title')} icon={Settings} onClose={onClose} maxWidth="max-w-2xl">
      {/* Section Tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 mb-5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer ${
                active
                  ? 'bg-white dark:bg-slate-700 text-orange-600 dark:text-orange-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'users' ? (
        <div className="space-y-5">
          {/* Current User Profile */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {currentUser?.avatar_url ? (
                  <img
                    src={currentUser.avatar_url}
                    alt=""
                    className="w-11 h-11 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-orange-500/15 text-orange-600 dark:text-orange-400 flex items-center justify-center font-bold text-base uppercase">
                    {currentUser?.username?.[0] || 'U'}
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-slate-900 dark:text-white">
                      {currentUser?.username}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                        currentUser?.role === 'admin'
                          ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {currentUser?.role === 'admin' && (
                        <ShieldCheck className="w-3 h-3" />
                      )}
                      {currentUser?.role === 'admin'
                        ? t('settings.roleAdmin')
                        : t('settings.roleUser')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {currentUser?.email || t('settings.noEmail')} •{' '}
                    {currentUser?.provider === 'google' ? 'Google' : t('settings.providerLocal')}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-900/70 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                {t('auth.signOut')}
              </button>
            </div>
          </div>

          {/* Edit Email & Password */}
          <form
            onSubmit={handleProfileSubmit}
            className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3"
          >
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {t('settings.editProfileTitle')}
            </h3>
            <div>
              <label className="block text-xs font-medium mb-1">
                {t('settings.emailCol')}
              </label>
              <input
                type="email"
                value={profileEmail}
                onChange={(e) => setProfileEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>

            {currentUser?.provider === 'local' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">
                    {t('settings.currentPasswordLabel')}
                  </label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    {t('settings.newPasswordLabel')}
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    minLength={newPassword ? 6 : undefined}
                    placeholder={t('settings.newPasswordPlaceholder')}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
              </div>
            )}

            {profileErr && (
              <p className="text-xs text-rose-600 dark:text-rose-400">{profileErr}</p>
            )}
            <div className="flex items-center justify-between pt-1">
              {profileMsg ? (
                <span className="text-xs text-emerald-600 font-medium">{profileMsg}</span>
              ) : (
                <span />
              )}
              <button
                type="submit"
                disabled={savingProfile}
                className="px-4 py-1.5 text-sm rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-medium disabled:opacity-60 cursor-pointer"
              >
                {t('settings.updateProfileBtn')}
              </button>
            </div>
          </form>

          {/* Admin: All Registered Users */}
          {currentUser?.role === 'admin' && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
                {t('settings.allUsersTitle')}
              </h3>
              {loadingUsers ? (
                <p className="text-xs text-slate-400">{t('articles.loading')}</p>
              ) : (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400">
                      <tr>
                        <th className="px-3 py-2 font-medium">{t('auth.username')}</th>
                        <th className="px-3 py-2 font-medium">{t('settings.emailCol')}</th>
                        <th className="px-3 py-2 font-medium">{t('settings.roleCol')}</th>
                        <th className="px-3 py-2 font-medium">{t('settings.providerCol')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {allUsers.map((u) => (
                        <tr key={u.id}>
                          <td className="px-3 py-2 font-medium text-slate-900 dark:text-slate-100">
                            {u.username}
                          </td>
                          <td className="px-3 py-2 text-slate-500 dark:text-slate-400">
                            {u.email || '—'}
                          </td>
                          <td className="px-3 py-2">
                            <span
                              className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded ${
                                u.role === 'admin'
                                  ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                              }`}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-slate-500 dark:text-slate-400 capitalize">
                            {u.provider}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {activeTab === 'display' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">
                    {t('settings.themeLabel')}
                  </label>
                  <select
                    value={localTheme}
                    onChange={(e) => setLocalTheme(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  >
                    <option value="light">{t('settings.themeLight')}</option>
                    <option value="dark">{t('settings.themeDark')}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    {t('settings.defaultViewLabel')}
                  </label>
                  <select
                    value={localView}
                    onChange={(e) => setLocalView(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  >
                    <option value="list">{t('topbar.viewList')}</option>
                    <option value="magazine">{t('topbar.viewMagazine')}</option>
                    <option value="cards">{t('topbar.viewCards')}</option>
                    <option value="expanded">{t('topbar.viewExpanded')}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5">
                  {t('settings.accentColorLabel')}
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {ACCENT_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setLocalAccent(c.id)}
                      title={c.id}
                      className={`w-7 h-7 rounded-full transition cursor-pointer ${
                        localAccent === c.id
                          ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-slate-900 scale-110'
                          : 'opacity-80 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  {t('settings.readerFontLabel')}
                </label>
                <select
                  value={localFont}
                  onChange={(e) => setLocalFont(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  <option value="sans">{t('articles.fontSans')}</option>
                  <option value="serif">{t('articles.fontSerif')}</option>
                </select>
              </div>

              <div className="space-y-2.5 pt-1">
                <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localSepia}
                    onChange={(e) => setLocalSepia(e.target.checked)}
                    className="accent-orange-500"
                  />
                  {t('settings.readerSepiaLabel')}
                </label>

                <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localHideEmpty}
                    onChange={(e) => setLocalHideEmpty(e.target.checked)}
                    className="accent-orange-500"
                  />
                  {t('settings.hideEmptyLabel')}
                </label>
              </div>
            </>
          )}

          {activeTab === 'general' && (
            <>
              <div>
                <label className="block text-xs font-medium mb-1">
                  {t('settings.languageLabel')}
                </label>
                <select
                  value={localLang}
                  onChange={(e) => setLocalLang(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  {SUPPORTED_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  {t('settings.refreshIntervalLabel')}
                </label>
                <select
                  value={refreshInterval}
                  onChange={(e) => setRefreshInterval(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  <option value="0">{t('settings.manualOnly')}</option>
                  <option value="5">5 {t('settings.minutes')}</option>
                  <option value="15">15 {t('settings.minutes')}</option>
                  <option value="30">30 {t('settings.minutes')}</option>
                  <option value="60">60 {t('settings.minutes')}</option>
                </select>
              </div>

              <label className="flex items-center gap-2.5 text-sm cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={markReadOnOpen}
                  onChange={(e) => setMarkReadOnOpen(e.target.checked)}
                  className="accent-orange-500"
                />
                {t('settings.markReadOnOpenLabel')}
              </label>
            </>
          )}

          <div className="flex items-center justify-between pt-2">
            {saved ? (
              <span className="text-xs text-emerald-600 font-medium">
                {t('settings.saved')}
              </span>
            ) : (
              <span />
            )}
            <button
              type="submit"
              className="px-4 py-2 text-sm rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-medium cursor-pointer"
            >
              {t('settings.save')}
            </button>
          </div>
        </form>
      )}
    </ModalShell>
  );
}

export function ShortcutsModal({ onClose }) {
  const { t } = useI18n();
  const rows = [
    ['j', t('shortcuts.nextArticle')],
    ['k', t('shortcuts.prevArticle')],
    ['m', t('shortcuts.toggleRead')],
    ['s', t('shortcuts.toggleStar')],
    ['b', t('shortcuts.toggleReadLater')],
    ['o / v', t('shortcuts.openOriginal')],
    ['r', t('shortcuts.refresh')],
    ['/', t('shortcuts.search')],
    ['?', t('shortcuts.help')],
    ['Esc', t('shortcuts.escape')],
  ];

  return (
    <ModalShell title={t('shortcuts.title')} icon={Keyboard} onClose={onClose}>
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {rows.map(([key, desc]) => (
          <div key={key} className="py-2 flex items-center justify-between text-sm">
            <span className="text-slate-600 dark:text-slate-300">{desc}</span>
            <kbd className="px-2 py-0.5 text-xs font-mono font-semibold rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700">
              {key}
            </kbd>
          </div>
        ))}
      </div>
    </ModalShell>
  );
}
