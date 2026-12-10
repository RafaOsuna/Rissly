import React, { useState, useEffect, useRef } from 'react';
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
  UserPlus,
  ShieldCheck,
  LogOut,
  Folder,
  FolderPlus,
  Pencil,
  Check,
  Plus,
  RefreshCw,
  ArrowUp,
  ArrowDown,
  BookOpen,
} from 'lucide-react';
import { useI18n, SUPPORTED_LANGUAGES } from '../i18n/index.jsx';
import { api } from '../api/client.js';
import { DEFAULT_SIDEBAR_ITEMS } from './Sidebar.jsx';
import { READER_FONTS, DEFAULT_SHARE_OPTIONS } from './ArticleReader.jsx';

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
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Close"
            className="p-2 -mr-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}

export function AddFeedModal({ folders, onClose, onSubscribed }) {
  const { t } = useI18n();
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [folderId, setFolderId] = useState('');
  const [localFolders, setLocalFolders] = useState(folders);
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreateInlineFolder = async () => {
    const name = newFolderName.trim();
    if (!name) return;
    setError('');
    try {
      const created = await api.createFolder(name);
      setLocalFolders((prev) => [...prev, created]);
      setFolderId(String(created.id));
      setNewFolderName('');
      setCreatingFolder(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    setError('');
    try {
      let targetFolderId = folderId;
      if (creatingFolder && newFolderName.trim()) {
        const created = await api.createFolder(newFolderName.trim());
        targetFolderId = String(created.id);
      }
      await api.addFeed({
        url: url.trim(),
        title: title.trim() || undefined,
        folderId: targetFolderId && targetFolderId !== '__new__' ? targetFolderId : undefined,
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
            value={creatingFolder ? '__new__' : folderId}
            onChange={(e) => {
              if (e.target.value === '__new__') {
                setCreatingFolder(true);
              } else {
                setCreatingFolder(false);
                setFolderId(e.target.value);
              }
            }}
            className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="">{t('feeds.noFolder')}</option>
            {localFolders.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
            <option value="__new__">+ {t('feeds.createFolder')}...</option>
          </select>

          {creatingFolder && (
            <div className="mt-2 flex items-center gap-1.5">
              <input
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleCreateInlineFolder();
                  }
                }}
                placeholder={t('feeds.folderNamePlaceholder')}
                autoFocus
                className="flex-1 px-3 py-1.5 text-sm rounded-xl border border-orange-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCreateInlineFolder}
                className="p-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white cursor-pointer"
                title={t('feeds.createFolder')}
              >
                <Check className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setCreatingFolder(false);
                  setNewFolderName('');
                }}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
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

function SubscriptionsManager({ folders, feeds, onChanged }) {
  const { t } = useI18n();
  const [newFolderName, setNewFolderName] = useState('');
  const [editingFolderId, setEditingFolderId] = useState(null);
  const [editingFolderName, setEditingFolderName] = useState('');

  const [newFeedUrl, setNewFeedUrl] = useState('');
  const [newFeedFolder, setNewFeedFolder] = useState('');
  const [addingFeed, setAddingFeed] = useState(false);
  const [feedErr, setFeedErr] = useState('');

  const [editingFeedId, setEditingFeedId] = useState(null);
  const [editingFeedTitle, setEditingFeedTitle] = useState('');

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    await api.createFolder(newFolderName.trim());
    setNewFolderName('');
    onChanged();
  };

  const handleSaveFolder = async (id) => {
    if (!editingFolderName.trim()) return;
    await api.renameFolder(id, editingFolderName.trim());
    setEditingFolderId(null);
    onChanged();
  };

  const handleDeleteFolder = async (id) => {
    if (!window.confirm(t('feeds.deleteFolderConfirm'))) return;
    await api.deleteFolder(id);
    onChanged();
  };

  const handleAddFeed = async (e) => {
    e.preventDefault();
    if (!newFeedUrl.trim()) return;
    setAddingFeed(true);
    setFeedErr('');
    try {
      await api.addFeed({
        url: newFeedUrl.trim(),
        folderId: newFeedFolder || undefined,
      });
      setNewFeedUrl('');
      onChanged();
    } catch (err) {
      setFeedErr(err.message);
    } finally {
      setAddingFeed(false);
    }
  };

  const handleSaveFeedTitle = async (id) => {
    if (!editingFeedTitle.trim()) return;
    await api.updateFeed(id, { title: editingFeedTitle.trim() });
    setEditingFeedId(null);
    onChanged();
  };

  const handleMoveFeed = async (id, folderId) => {
    await api.updateFeed(id, { folder_id: folderId || null });
    onChanged();
  };

  const handleDeleteFeed = async (id) => {
    if (!window.confirm(t('feeds.deleteConfirm'))) return;
    await api.deleteFeed(id);
    onChanged();
  };

  return (
    <div className="space-y-6">
      {/* Folders Management */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <Folder className="w-3.5 h-3.5 text-amber-500" />
          {t('nav.folders')}
        </h3>
        <form onSubmit={handleCreateFolder} className="flex gap-2">
          <input
            type="text"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder={t('feeds.folderNamePlaceholder')}
            className="flex-1 px-3 py-1.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-medium cursor-pointer"
          >
            <FolderPlus className="w-4 h-4" />
            {t('feeds.createFolder')}
          </button>
        </form>

        <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800">
          {folders.length === 0 ? (
            <p className="text-xs text-slate-400 p-3 text-center">
              {t('settings.noFolders')}
            </p>
          ) : (
            folders.map((folder) => (
              <div
                key={folder.id}
                className="flex items-center justify-between gap-2 px-3 py-2"
              >
                {editingFolderId === folder.id ? (
                  <div className="flex items-center gap-1.5 flex-1">
                    <input
                      type="text"
                      value={editingFolderName}
                      onChange={(e) => setEditingFolderName(e.target.value)}
                      autoFocus
                      className="flex-1 px-2 py-1 text-sm rounded-lg border border-orange-500 bg-white dark:bg-slate-800"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveFolder(folder.id)}
                      className="p-1 rounded-lg bg-emerald-500 text-white cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingFolderId(null)}
                      className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2 min-w-0">
                      <Folder className="w-4 h-4 text-amber-500 shrink-0" />
                      <span className="text-sm font-medium truncate">
                        {folder.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingFolderId(folder.id);
                          setEditingFolderName(folder.name);
                        }}
                        title={t('settings.rename')}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteFolder(folder.id)}
                        title={t('rules.delete')}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Feeds Management */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <Rss className="w-3.5 h-3.5 text-orange-500" />
          {t('nav.subscriptions')}
        </h3>
        <form onSubmit={handleAddFeed} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={newFeedUrl}
            onChange={(e) => setNewFeedUrl(e.target.value)}
            placeholder={t('feeds.urlPlaceholder')}
            className="flex-1 px-3 py-1.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
          />
          <select
            value={newFeedFolder}
            onChange={(e) => setNewFeedFolder(e.target.value)}
            className="px-3 py-1.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
          >
            <option value="">{t('feeds.noFolder')}</option>
            {folders.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={addingFeed}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-sm rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-medium disabled:opacity-60 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {addingFeed ? t('feeds.subscribing') : t('feeds.subscribe')}
          </button>
        </form>
        {feedErr && (
          <p className="text-xs text-rose-600 dark:text-rose-400">{feedErr}</p>
        )}

        <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800">
          {feeds.map((feed) => (
            <div
              key={feed.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3 py-2.5"
            >
              {editingFeedId === feed.id ? (
                <div className="flex items-center gap-1.5 flex-1">
                  <input
                    type="text"
                    value={editingFeedTitle}
                    onChange={(e) => setEditingFeedTitle(e.target.value)}
                    autoFocus
                    className="flex-1 px-2 py-1 text-sm rounded-lg border border-orange-500 bg-white dark:bg-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveFeedTitle(feed.id)}
                    className="p-1 rounded-lg bg-emerald-500 text-white cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingFeedId(null)}
                    className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">{feed.title}</div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {feed.url}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <select
                      value={feed.folder_id || ''}
                      onChange={(e) => handleMoveFeed(feed.id, e.target.value)}
                      title={t('feeds.moveToFolder')}
                      className="text-xs px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 max-w-[130px]"
                    >
                      <option value="">{t('feeds.noFolder')}</option>
                      {folders.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingFeedId(feed.id);
                        setEditingFeedTitle(feed.title);
                      }}
                      title={t('feeds.renameFeed')}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.refreshFeed(feed.id);
                        onChanged();
                      }}
                      title={t('feeds.refreshFeed')}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-orange-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteFeed(feed.id)}
                      title={t('feeds.unsubscribe')}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Import / Export (OPML) */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <Upload className="w-3.5 h-3.5 text-indigo-500" />
          {t('settings.importExportTitle')}
        </h3>
        <OpmlSection onImported={onChanged} />
      </div>
    </div>
  );
}

function OpmlSection({ onImported }) {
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
  );
}

function RulesSection({ feeds, tags, onRulesChanged }) {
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
  );
}

function ShortcutsSection() {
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
    <div className="divide-y divide-slate-100 dark:divide-slate-800">
      {rows.map(([key, desc]) => (
        <div key={key} className="py-2.5 flex items-center justify-between text-sm">
          <span className="text-slate-600 dark:text-slate-300">{desc}</span>
          <kbd className="px-2 py-0.5 text-xs font-mono font-semibold rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700">
            {key}
          </kbd>
        </div>
      ))}
    </div>
  );
}

export function SettingsModal({
  initialTab = 'general',
  settings,
  folders = [],
  feeds = [],
  tags = [],
  sidebarItems = DEFAULT_SIDEBAR_ITEMS,
  shareOptions = DEFAULT_SHARE_OPTIONS,
  currentUser,
  adminStats = null,
  onLogout,
  onProfileUpdated,
  onOverviewChanged,
  theme,
  uiStyle,
  onPreviewUiStyle,
  accentColor,
  viewMode,
  readerFont,
  readerTheme,
  readerFontSize,
  hideEmpty,
  showReadingPane,
  autoNextFeed,
  autoNextFolder,
  onSave,
  onClose,
}) {
  const { lang, setLang, t } = useI18n();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [localLang, setLocalLang] = useState(lang);
  const [localTheme, setLocalTheme] = useState(theme);
  const [localUiStyle, setLocalUiStyle] = useState(uiStyle || 'bento');
  const [localAccent, setLocalAccent] = useState(accentColor || 'orange');
  const [localView, setLocalView] = useState(viewMode);
  const [localFont, setLocalFont] = useState(readerFont || 'sans');
  const [localReaderTheme, setLocalReaderTheme] = useState(readerTheme || 'default');
  const [localFontSize, setLocalFontSize] = useState(String(readerFontSize || 16));
  const [localHideEmpty, setLocalHideEmpty] = useState(Boolean(hideEmpty));
  const [localShowPane, setLocalShowPane] = useState(showReadingPane !== false);
  const [localSidebarItems, setLocalSidebarItems] = useState(sidebarItems);
  const [localShareOptions, setLocalShareOptions] = useState(shareOptions);
  const [refreshInterval, setRefreshInterval] = useState(
    settings.refresh_interval || '15'
  );
  const [markReadOnOpen, setMarkReadOnOpen] = useState(
    settings.mark_read_on_open !== 'false'
  );
  const [localAutoNextFeed, setLocalAutoNextFeed] = useState(Boolean(autoNextFeed));
  const [localAutoNextFolder, setLocalAutoNextFolder] = useState(Boolean(autoNextFolder));
  const [saved, setSaved] = useState(false);
  const savedTimerRef = useRef(null);
  const [allUsers, setAllUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [regMode, setRegMode] = useState(
    settings.registration_mode ||
      (settings.allow_public_registration === 'false' ? 'approval' : 'open')
  );
  const [savingRegSetting, setSavingRegSetting] = useState(false);
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState('user');
  const [creatingUser, setCreatingUser] = useState(false);
  const [createUserErr, setCreateUserErr] = useState('');
  const [profileEmail, setProfileEmail] = useState(currentUser?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [apiPassword, setApiPassword] = useState('');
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

  const autoSavePatch = async (patch) => {
    try {
      await onSave(patch);
      setSaved(true);
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
      savedTimerRef.current = setTimeout(() => setSaved(false), 1800);
    } catch (err) {
      console.error('Save settings error:', err);
    }
  };

  const moveSidebarItem = (index, delta) => {
    setLocalSidebarItems((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      autoSavePatch({ sidebar_items: JSON.stringify(next) });
      return next;
    });
  };

  const toggleSidebarItem = (id) => {
    setLocalSidebarItems((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, visible: !item.visible } : item
      );
      autoSavePatch({ sidebar_items: JSON.stringify(next) });
      return next;
    });
  };

  const toggleShareOption = (id) => {
    setLocalShareOptions((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      autoSavePatch({ share_options: JSON.stringify(next) });
      return next;
    });
  };

  const shareOptionLabels = {
    copy_url: t('articles.copyLink'),
    copy_full: t('articles.copyTitleLink'),
    native: t('articles.shareNative'),
    email: t('articles.shareEmail'),
    whatsapp: 'WhatsApp',
    telegram: 'Telegram',
    x: 'X / Twitter',
    linkedin: 'LinkedIn',
    reddit: 'Reddit',
    bluesky: 'Bluesky',
  };

  const sidebarLabels = {
    all: t('nav.allArticles'),
    unread: t('nav.unread'),
    starred: t('nav.starred'),
    read_later: t('nav.readLater'),
    recent: t('nav.recentlyRead'),
    subscriptions: t('nav.subscriptions'),
    tags: t('nav.tags'),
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
        apiPassword: apiPassword || undefined,
      });
      onProfileUpdated?.(res.user);
      setCurrentPassword('');
      setNewPassword('');
      setApiPassword('');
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

  // Ordered sections: General first, Interface & Reading split, Shortcuts at the end
  const tabs = [
    { id: 'general', label: t('settings.tabGeneral'), icon: Sliders },
    { id: 'interface', label: t('settings.tabInterface'), icon: Palette },
    { id: 'reading', label: t('settings.tabReading'), icon: BookOpen },
    { id: 'rules', label: t('settings.tabRules'), icon: Zap },
    { id: 'users', label: t('settings.tabUsers'), icon: Users },
    { id: 'shortcuts', label: t('settings.tabShortcuts'), icon: Keyboard },
  ];

  return (
    <ModalShell
      title={t('settings.title')}
      icon={Settings}
      onClose={onClose}
      maxWidth="max-w-4xl"
    >
      <div className="flex flex-col sm:flex-row gap-5 min-h-[420px]">
        {/* Left Navigation */}
        <nav className="flex sm:flex-col gap-1 overflow-x-auto sm:overflow-visible sm:w-48 shrink-0 pb-2 sm:pb-0 sm:border-r sm:border-slate-200 dark:sm:border-slate-800 sm:pr-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'bg-orange-500/12 text-orange-600 dark:text-orange-400 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </span>
                {tab.id === 'users' && adminStats && (
                  <span className="inline-flex items-center gap-1">
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 tabular-nums">
                      {adminStats.totalUsers}
                    </span>
                    {adminStats.pendingUsers > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white tabular-nums">
                        {adminStats.pendingUsers}
                      </span>
                    )}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Content */}
        <div className="flex-1 min-w-0">
          {(activeTab === 'general' || activeTab === 'interface' || activeTab === 'reading') && (
            <div className="space-y-4">
              {activeTab === 'general' && (
                <>
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      {t('settings.languageLabel')}
                    </label>
                    <select
                      value={localLang}
                      onChange={(e) => {
                        const v = e.target.value;
                        setLocalLang(v);
                        setLang(v);
                        autoSavePatch({ language: v });
                      }}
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
                      onChange={(e) => {
                        const v = e.target.value;
                        setRefreshInterval(v);
                        autoSavePatch({ refresh_interval: v });
                      }}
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
                      onChange={(e) => {
                        const v = e.target.checked;
                        setMarkReadOnOpen(v);
                        autoSavePatch({ mark_read_on_open: String(v) });
                      }}
                      className="accent-orange-500"
                    />
                    {t('settings.markReadOnOpenLabel')}
                  </label>

                  <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={localAutoNextFeed}
                      onChange={(e) => {
                        const v = e.target.checked;
                        setLocalAutoNextFeed(v);
                        autoSavePatch({ auto_next_feed: String(v) });
                      }}
                      className="accent-orange-500"
                    />
                    {t('settings.autoNextFeedLabel')}
                  </label>

                  <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={localAutoNextFolder}
                      onChange={(e) => {
                        const v = e.target.checked;
                        setLocalAutoNextFolder(v);
                        autoSavePatch({ auto_next_folder: String(v) });
                      }}
                      className="accent-orange-500"
                    />
                    {t('settings.autoNextFolderLabel')}
                  </label>

                  <div className="pt-2 space-y-2">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      {t('settings.shareOptionsLabel')}
                    </label>
                    <div className="grid grid-cols-2 gap-2 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                      {DEFAULT_SHARE_OPTIONS.map((optId) => (
                        <label
                          key={optId}
                          className="flex items-center gap-2 text-xs cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={localShareOptions.includes(optId)}
                            onChange={() => toggleShareOption(optId)}
                            className="accent-orange-500"
                          />
                          <span className="truncate">
                            {shareOptionLabels[optId] || optId}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'interface' && (
                <>
                  <div>
                    <label className="block text-xs font-medium mb-1.5">
                      {t('settings.uiStyleLabel')}
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {['bento', 'editorial', 'magazine', 'swiss', 'classic'].map(
                        (st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => {
                              setLocalUiStyle(st);
                              onPreviewUiStyle?.(st);
                              autoSavePatch({ ui_style: st });
                            }}
                            className={`text-left p-2.5 rounded-xl border transition cursor-pointer ${
                              localUiStyle === st
                                ? 'border-orange-500 bg-orange-500/10 ring-1 ring-orange-500/30'
                                : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                            }`}
                          >
                            <div className="text-xs font-semibold text-slate-900 dark:text-white">
                              {t(`settings.style_${st}`)}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                              {t(`settings.styleDesc_${st}`)}
                            </div>
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        {t('settings.themeLabel')}
                      </label>
                      <select
                        value={localTheme}
                        onChange={(e) => {
                          const v = e.target.value;
                          setLocalTheme(v);
                          autoSavePatch({ theme: v });
                        }}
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
                        onChange={(e) => {
                          const v = e.target.value;
                          setLocalView(v);
                          autoSavePatch({ view_mode: v });
                        }}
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
                          onClick={() => {
                            setLocalAccent(c.id);
                            autoSavePatch({ accent_color: c.id });
                          }}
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

                  <div className="space-y-2.5 pt-1">
                    <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={localHideEmpty}
                        onChange={(e) => {
                          const v = e.target.checked;
                          setLocalHideEmpty(v);
                          autoSavePatch({ hide_empty: String(v) });
                        }}
                        className="accent-orange-500"
                      />
                      {t('settings.hideEmptyLabel')}
                    </label>

                    <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={localShowPane}
                        onChange={(e) => {
                          const v = e.target.checked;
                          setLocalShowPane(v);
                          autoSavePatch({ show_reading_pane: String(v) });
                        }}
                        className="accent-orange-500"
                      />
                      {t('settings.showReadingPaneLabel')}
                    </label>
                  </div>

                  {/* Left Sidebar Visibility & Ordering */}
                  <div className="pt-2 space-y-2">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      {t('settings.sidebarSectionsLabel')}
                    </label>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800">
                      {localSidebarItems.map((item, idx) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between px-3 py-2 text-sm"
                        >
                          <label className="flex items-center gap-2.5 cursor-pointer flex-1">
                            <input
                              type="checkbox"
                              checked={item.visible}
                              onChange={() => toggleSidebarItem(item.id)}
                              className="accent-orange-500"
                            />
                            <span>{sidebarLabels[item.id] || item.id}</span>
                          </label>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveSidebarItem(idx, -1)}
                              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === localSidebarItems.length - 1}
                              onClick={() => moveSidebarItem(idx, 1)}
                              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'reading' && (
                <>
                  <div>
                    <label className="block text-xs font-medium mb-1.5">
                      {t('settings.readerFontLabel')}
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {Object.keys(READER_FONTS).map((fk) => (
                        <button
                          key={fk}
                          type="button"
                          onClick={() => {
                            setLocalFont(fk);
                            autoSavePatch({ reader_font: fk });
                          }}
                          style={{ fontFamily: READER_FONTS[fk] }}
                          className={`text-left px-3 py-2.5 rounded-xl border text-sm transition cursor-pointer ${
                            localFont === fk
                              ? 'border-orange-500 bg-orange-500/10 text-orange-600 dark:text-orange-400 font-semibold'
                              : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                          }`}
                        >
                          {t(`articles.font_${fk}`)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1.5">
                      {t('settings.readerThemeLabel')}
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {[
                        { id: 'default', bg: 'bg-white dark:bg-slate-900', text: 'text-slate-900 dark:text-slate-100' },
                        { id: 'sepia', bg: 'bg-[#f8f1e3]', text: 'text-[#3b2f20]' },
                        { id: 'paper', bg: 'bg-[#fcfbf7]', text: 'text-slate-800' },
                        { id: 'contrast', bg: 'bg-white', text: 'text-black' },
                        { id: 'night', bg: 'bg-slate-950', text: 'text-slate-200' },
                      ].map((rt) => (
                        <button
                          key={rt.id}
                          type="button"
                          onClick={() => {
                            setLocalReaderTheme(rt.id);
                            autoSavePatch({ reader_theme: rt.id });
                          }}
                          className={`px-3 py-2.5 rounded-xl border text-xs font-medium transition cursor-pointer ${rt.bg} ${rt.text} ${
                            localReaderTheme === rt.id
                              ? 'border-orange-500 ring-2 ring-orange-500/30'
                              : 'border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {t(`articles.theme_${rt.id}`)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">
                      {t('settings.readerFontSizeLabel')}
                    </label>
                    <select
                      value={localFontSize}
                      onChange={(e) => {
                        const v = e.target.value;
                        setLocalFontSize(v);
                        autoSavePatch({ reader_font_size: v });
                      }}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                    >
                      <option value="14">14px ({t('settings.sizeSmall')})</option>
                      <option value="16">16px ({t('settings.sizeMedium')})</option>
                      <option value="18">18px ({t('settings.sizeLarge')})</option>
                      <option value="20">20px ({t('settings.sizeXLarge')})</option>
                    </select>
                  </div>
                </>
              )}

              {saved && (
                <div className="pt-1">
                  <span className="text-xs text-emerald-600 font-medium">
                    {t('settings.saved')}
                  </span>
                </div>
              )}
            </div>
          )}

          {activeTab === 'rules' && (
            <RulesSection
              feeds={feeds}
              tags={tags}
              onRulesChanged={onOverviewChanged}
            />
          )}

          {activeTab === 'shortcuts' && <ShortcutsSection />}

          {activeTab === 'users' && (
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
                        {currentUser?.provider === 'google'
                          ? 'Google'
                          : t('settings.providerLocal')}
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
                  <p className="text-xs text-rose-600 dark:text-rose-400">
                    {profileErr}
                  </p>
                )}
                <div className="flex items-center justify-between pt-1">
                  {profileMsg ? (
                    <span className="text-xs text-emerald-600 font-medium">
                      {profileMsg}
                    </span>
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

              {/* Mobile Sync (FreshRSS / Google Reader API) */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {t('settings.mobileSyncTitle')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t('settings.mobileSyncDesc')}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <div className="text-slate-400 mb-0.5">{t('settings.mobileSyncUrl')}</div>
                    <code className="font-mono text-[11px] break-all select-all">
                      {typeof window !== 'undefined' ? `${window.location.origin}/api/greader.php` : '/api/greader.php'}
                    </code>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <div className="text-slate-400 mb-0.5">{t('auth.username')}</div>
                    <code className="font-mono text-[11px] select-all">
                      {currentUser?.username}
                    </code>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <input
                    type="password"
                    value={apiPassword}
                    onChange={(e) => setApiPassword(e.target.value)}
                    placeholder={t('settings.mobileSyncPassPlaceholder')}
                    className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                  <button
                    type="button"
                    disabled={savingProfile || apiPassword.length < 6}
                    onClick={handleProfileSubmit}
                    className="px-3 py-1.5 text-xs rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white font-medium disabled:opacity-50 cursor-pointer"
                  >
                    {t('settings.mobileSyncSavePass')}
                  </button>
                </div>
              </div>

              {/* Admin: Registration Policy & All Registered Users */}
              {currentUser?.role === 'admin' && (
                <div className="space-y-3">
                  {/* Registration Mode Selector */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50/70 dark:bg-slate-800/40 space-y-2.5">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                      {t('settings.regModeTitle')}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {[
                        {
                          id: 'open',
                          label: t('settings.regModeOpen'),
                          hint: t('settings.regModeOpenHint'),
                        },
                        {
                          id: 'approval',
                          label: t('settings.regModeApproval'),
                          hint: t('settings.regModeApprovalHint'),
                        },
                        {
                          id: 'closed',
                          label: t('settings.regModeClosed'),
                          hint: t('settings.regModeClosedHint'),
                        },
                      ].map((opt) => {
                        const selected = regMode === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={savingRegSetting}
                            onClick={async () => {
                              const prev = regMode;
                              setRegMode(opt.id);
                              setSavingRegSetting(true);
                              try {
                                await onSave({ registration_mode: opt.id });
                              } catch {
                                setRegMode(prev);
                              } finally {
                                setSavingRegSetting(false);
                              }
                            }}
                            className={`text-left p-2.5 rounded-xl border transition cursor-pointer disabled:opacity-60 ${
                              selected
                                ? 'border-orange-500 bg-orange-500/10 text-slate-900 dark:text-white'
                                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                            }`}
                          >
                            <div className="text-xs font-semibold">{opt.label}</div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                              {opt.hint}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Header + Create User Button */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
                      <span>{t('settings.allUsersTitle')}</span>
                      <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 tabular-nums">
                        {allUsers.length || adminStats?.totalUsers || 0}
                      </span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setShowCreateUser((v) => !v);
                        setCreateUserErr('');
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-orange-500 hover:bg-orange-600 text-white transition cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>{t('settings.createUserBtn')}</span>
                    </button>
                  </div>

                  {/* Inline Admin Create User Form */}
                  {showCreateUser && (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50/70 dark:bg-slate-800/40 space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={newUserName}
                          onChange={(e) => setNewUserName(e.target.value)}
                          placeholder={t('auth.usernamePlaceholder')}
                          className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                        />
                        <input
                          type="email"
                          value={newUserEmail}
                          onChange={(e) => setNewUserEmail(e.target.value)}
                          placeholder={t('auth.emailOptional')}
                          className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                        />
                        <input
                          type="password"
                          value={newUserPassword}
                          onChange={(e) => setNewUserPassword(e.target.value)}
                          placeholder={t('auth.password')}
                          className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                        />
                        <select
                          value={newUserRole}
                          onChange={(e) => setNewUserRole(e.target.value)}
                          className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                        >
                          <option value="user">user</option>
                          <option value="admin">admin</option>
                        </select>
                      </div>
                      {createUserErr && (
                        <p className="text-xs text-rose-500">{createUserErr}</p>
                      )}
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowCreateUser(false)}
                          className="px-3 py-1.5 rounded-lg text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          {t('feeds.cancel')}
                        </button>
                        <button
                          type="button"
                          disabled={creatingUser}
                          onClick={async () => {
                            setCreateUserErr('');
                            setCreatingUser(true);
                            try {
                              await api.createUser({
                                username: newUserName,
                                email: newUserEmail,
                                password: newUserPassword,
                                role: newUserRole,
                              });
                              const r = await api.getUsers();
                              setAllUsers(r.users || []);
                              onOverviewChanged?.();
                              setNewUserName('');
                              setNewUserEmail('');
                              setNewUserPassword('');
                              setNewUserRole('user');
                              setShowCreateUser(false);
                            } catch (err) {
                              setCreateUserErr(err.message);
                            } finally {
                              setCreatingUser(false);
                            }
                          }}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-orange-500 hover:bg-orange-600 text-white cursor-pointer disabled:opacity-60"
                        >
                          {creatingUser
                            ? t('auth.submitting')
                            : t('settings.createUserSubmit')}
                        </button>
                      </div>
                    </div>
                  )}

                  {loadingUsers ? (
                    <p className="text-xs text-slate-400">{t('articles.loading')}</p>
                  ) : (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400">
                          <tr>
                            <th className="px-3 py-2 font-medium">
                              {t('auth.username')}
                            </th>
                            <th className="px-3 py-2 font-medium">
                              {t('settings.emailCol')}
                            </th>
                            <th className="px-3 py-2 font-medium">
                              {t('settings.roleCol')}
                            </th>
                            <th className="px-3 py-2 font-medium">
                              {t('settings.statusCol')}
                            </th>
                            <th className="px-3 py-2 font-medium text-right">
                              {t('settings.actionsCol')}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {allUsers.map((u) => {
                            const isSelf = u.id === currentUser?.id;
                            const isPending = u.status === 'pending';
                            return (
                              <tr key={u.id}>
                                <td className="px-3 py-2 font-medium text-slate-900 dark:text-slate-100">
                                  {u.username}{' '}
                                  {isSelf && (
                                    <span className="text-[10px] text-slate-400">
                                      ({t('settings.youBadge')})
                                    </span>
                                  )}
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
                                <td className="px-3 py-2">
                                  <span
                                    className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded ${
                                      isPending
                                        ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                                        : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                    }`}
                                  >
                                    {isPending
                                      ? t('settings.statusPending')
                                      : t('settings.statusActive')}
                                  </span>
                                </td>
                                <td className="px-3 py-2 text-right">
                                  {!isSelf && (
                                    <div className="inline-flex items-center gap-1">
                                      {isPending ? (
                                        <button
                                          type="button"
                                          onClick={async () => {
                                            await api.updateUser(u.id, { status: 'active' });
                                            const r = await api.getUsers();
                                            setAllUsers(r.users || []);
                                            onOverviewChanged?.();
                                          }}
                                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 transition cursor-pointer"
                                        >
                                          <Check className="w-3 h-3" />
                                          <span>{t('settings.approveUser')}</span>
                                        </button>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={async () => {
                                            const nextRole =
                                              u.role === 'admin' ? 'user' : 'admin';
                                            await api.updateUser(u.id, { role: nextRole });
                                            const r = await api.getUsers();
                                            setAllUsers(r.users || []);
                                          }}
                                          title={
                                            u.role === 'admin'
                                              ? t('settings.revokeAdmin')
                                              : t('settings.makeAdmin')
                                          }
                                          className={`px-2 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer ${
                                            u.role === 'admin'
                                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                                              : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 hover:bg-amber-500/25'
                                          }`}
                                        >
                                          {u.role === 'admin'
                                            ? t('settings.revokeAdmin')
                                            : t('settings.makeAdmin')}
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={async () => {
                                          if (
                                            !window.confirm(
                                              t('settings.deleteUserConfirm', {
                                                name: u.username,
                                              })
                                            )
                                          ) {
                                            return;
                                          }
                                          await api.deleteUser(u.id);
                                          const r = await api.getUsers();
                                          setAllUsers(r.users || []);
                                          onOverviewChanged?.();
                                        }}
                                        title={t('rules.delete')}
                                        className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </ModalShell>
  );
}
