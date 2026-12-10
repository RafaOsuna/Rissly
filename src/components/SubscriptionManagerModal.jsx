import React, { useState } from 'react';
import {
  X,
  Rss,
  Folder,
  FolderPlus,
  Upload,
  Download,
  Pencil,
  Check,
  Trash2,
  RefreshCw,
  Plus,
  Search,
  AlertCircle,
  AlertTriangle,
  Clock,
  CheckCircle2,
  SlidersHorizontal,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import { api } from '../api/client.js';

export default function SubscriptionManagerModal({
  folders = [],
  feeds = [],
  onChanged,
  onClose,
}) {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState('feeds');

  // Feeds state
  const [feedSearch, setFeedSearch] = useState('');
  const [healthFilter, setHealthFilter] = useState('all');
  const [newFeedUrl, setNewFeedUrl] = useState('');
  const [newFeedFolder, setNewFeedFolder] = useState('');
  const [creatingInlineFolder, setCreatingInlineFolder] = useState(false);
  const [inlineFolderName, setInlineFolderName] = useState('');
  const [addingFeed, setAddingFeed] = useState(false);
  const [feedErr, setFeedErr] = useState('');
  const [editingFeedId, setEditingFeedId] = useState(null);
  const [editingFeedTitle, setEditingFeedTitle] = useState('');
  const [refreshingFeedId, setRefreshingFeedId] = useState(null);
  const [refreshedFeedInfo, setRefreshedFeedInfo] = useState(null);

  // Folders state
  const [newFolderName, setNewFolderName] = useState('');
  const [editingFolderId, setEditingFolderId] = useState(null);
  const [editingFolderName, setEditingFolderName] = useState('');
  const [expandedFolders, setExpandedFolders] = useState({});

  // OPML state
  const [xml, setXml] = useState('');
  const [opmlLoading, setOpmlLoading] = useState(false);
  const [opmlMsg, setOpmlMsg] = useState('');
  const [opmlErr, setOpmlErr] = useState('');

  const handleCreateInlineFolder = async () => {
    const name = inlineFolderName.trim();
    if (!name) return;
    setFeedErr('');
    try {
      const created = await api.createFolder(name);
      setNewFeedFolder(String(created.id));
      setInlineFolderName('');
      setCreatingInlineFolder(false);
      onChanged();
    } catch (err) {
      setFeedErr(err.message);
    }
  };

  const handleAddFeed = async (e) => {
    e.preventDefault();
    if (!newFeedUrl.trim()) return;
    setAddingFeed(true);
    setFeedErr('');
    try {
      let targetFolderId = newFeedFolder;
      if (creatingInlineFolder && inlineFolderName.trim()) {
        const created = await api.createFolder(inlineFolderName.trim());
        targetFolderId = String(created.id);
        setInlineFolderName('');
        setCreatingInlineFolder(false);
      }
      await api.addFeed({
        url: newFeedUrl.trim(),
        folderId: targetFolderId && targetFolderId !== '__new__' ? targetFolderId : undefined,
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

  const handleOpmlFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setXml(await file.text());
  };

  const handleOpmlImport = async () => {
    if (!xml.trim()) return;
    setOpmlLoading(true);
    setOpmlErr('');
    setOpmlMsg('');
    try {
      const res = await api.importOpml(xml);
      setOpmlMsg(
        t('opml.importSuccess', { count: res.imported, total: res.totalInFile })
      );
      onChanged();
    } catch (err) {
      setOpmlErr(err.message);
    } finally {
      setOpmlLoading(false);
    }
  };

  const getHealthStatus = (f) =>
    f.health_status || (f.fetch_error ? ((f.consecutive_errors || 1) >= 3 ? 'error' : 'warning') : 'healthy');

  const healthCounts = feeds.reduce(
    (acc, f) => {
      const st = getHealthStatus(f);
      if (st === 'error' || st === 'warning') acc.issues += 1;
      else if (st === 'stale') acc.stale += 1;
      else acc.healthy += 1;
      return acc;
    },
    { all: feeds.length, healthy: 0, issues: 0, stale: 0 }
  );

  const filteredFeeds = feeds.filter((f) => {
    const st = getHealthStatus(f);
    if (healthFilter === 'healthy' && st !== 'healthy') return false;
    if (healthFilter === 'issues' && st !== 'error' && st !== 'warning') return false;
    if (healthFilter === 'stale' && st !== 'stale') return false;
    if (!feedSearch.trim()) return true;
    const q = feedSearch.toLowerCase();
    return (
      f.title.toLowerCase().includes(q) || f.url.toLowerCase().includes(q)
    );
  });

  const tabs = [
    { id: 'feeds', label: t('subs.tabFeeds'), icon: Rss, count: feeds.length },
    { id: 'folders', label: t('subs.tabFolders'), icon: Folder, count: folders.length },
    { id: 'opml', label: t('subs.tabImportExport'), icon: Upload },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="w-5 h-5 text-orange-500" />
            <h2 className="font-semibold text-base text-slate-900 dark:text-white">
              {t('nav.manageSubscriptions')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 -mr-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-navigation Tabs (FreshRSS style: Feeds | Folders | Import/Export) */}
        <div className="px-5 pt-3 border-b border-slate-200 dark:border-slate-800 flex gap-2 bg-slate-50/70 dark:bg-slate-900/80 shrink-0">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-medium border-b-2 transition cursor-pointer ${
                  active
                    ? 'border-orange-500 text-orange-600 dark:text-orange-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400 tabular-nums">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {activeTab === 'feeds' && (
            <>
              {/* Add Feed Bar */}
              <form
                onSubmit={handleAddFeed}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2"
              >
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={newFeedUrl}
                    onChange={(e) => setNewFeedUrl(e.target.value)}
                    placeholder={t('feeds.urlPlaceholder')}
                    className="flex-1 px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                  <select
                    value={creatingInlineFolder ? '__new__' : newFeedFolder}
                    onChange={(e) => {
                      if (e.target.value === '__new__') {
                        setCreatingInlineFolder(true);
                      } else {
                        setCreatingInlineFolder(false);
                        setNewFeedFolder(e.target.value);
                      }
                    }}
                    className="px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    <option value="">{t('feeds.noFolder')}</option>
                    {folders.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                    <option value="__new__">+ {t('feeds.createFolder')}...</option>
                  </select>
                  <button
                    type="submit"
                    disabled={addingFeed}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-medium disabled:opacity-60 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    {addingFeed ? t('feeds.subscribing') : t('feeds.subscribe')}
                  </button>
                </div>

                {creatingInlineFolder && (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={inlineFolderName}
                      onChange={(e) => setInlineFolderName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleCreateInlineFolder();
                        }
                      }}
                      placeholder={t('feeds.folderNamePlaceholder')}
                      autoFocus
                      className="flex-1 px-3 py-1.5 text-sm rounded-xl border border-orange-500 bg-white dark:bg-slate-900"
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
                        setCreatingInlineFolder(false);
                        setInlineFolderName('');
                      }}
                      className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </form>
              {feedErr && (
                <p className="text-xs text-rose-600 dark:text-rose-400">{feedErr}</p>
              )}

              {/* Search & Health Filter */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={feedSearch}
                    onChange={(e) => setFeedSearch(e.target.value)}
                    placeholder={t('subs.searchFeeds')}
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: 'all', label: t('subs.healthAll'), count: healthCounts.all },
                    { id: 'healthy', label: t('subs.healthHealthy'), count: healthCounts.healthy },
                    { id: 'issues', label: t('subs.healthIssues'), count: healthCounts.issues },
                    { id: 'stale', label: t('subs.healthStale'), count: healthCounts.stale },
                  ].map((pill) => (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setHealthFilter(pill.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${
                        healthFilter === pill.id
                          ? 'bg-orange-500 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      <span>{pill.label}</span>
                      <span className="opacity-80 tabular-nums">{pill.count}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Feeds Table */}
              <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800">
                {filteredFeeds.map((feed) => {
                  const health = getHealthStatus(feed);
                  const errCount = feed.consecutive_errors || (feed.fetch_error ? 1 : 0);
                  const lastPostLabel = feed.last_article_at
                    ? `${t('subs.lastArticle')}: ${new Date(feed.last_article_at).toLocaleDateString()}`
                    : t('subs.noArticlesYet');
                  return (
                  <div
                    key={feed.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3.5 py-2.5"
                  >
                    {editingFeedId === feed.id ? (
                      <div className="flex items-center gap-1.5 flex-1">
                        <input
                          type="text"
                          value={editingFeedTitle}
                          onChange={(e) => setEditingFeedTitle(e.target.value)}
                          autoFocus
                          className="flex-1 px-2.5 py-1 text-sm rounded-lg border border-orange-500 bg-white dark:bg-slate-800"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveFeedTitle(feed.id)}
                          className="p-1.5 rounded-lg bg-emerald-500 text-white cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingFeedId(null)}
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          {health === 'error' ? (
                            <span title={feed.fetch_error}>
                              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                            </span>
                          ) : health === 'warning' ? (
                            <span title={feed.fetch_error}>
                              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                            </span>
                          ) : health === 'stale' ? (
                            <span title={t('subs.statusStale')}>
                              <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                            </span>
                          ) : (
                            <span title={t('subs.statusHealthy')}>
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                            </span>
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="text-sm font-medium truncate">
                                {feed.title}
                              </span>
                              {health === 'error' && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 font-medium shrink-0">
                                  {t('subs.statusError', { n: errCount })}
                                </span>
                              )}
                              {health === 'warning' && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 font-medium shrink-0">
                                  {t('subs.statusWarning', { n: errCount })}
                                </span>
                              )}
                              {health === 'stale' && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-medium shrink-0">
                                  {t('subs.statusStale')}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-400 truncate">
                              {feed.url}
                            </div>
                            <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                              <span>{lastPostLabel}</span>
                              {feed.article_count !== undefined && (
                                <span>· {t('subs.articlesCount', { n: feed.article_count })}</span>
                              )}
                              {feed.fetch_error && (
                                <span className="text-rose-500 dark:text-rose-400 truncate max-w-xs" title={feed.fetch_error}>
                                  · {feed.fetch_error}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <select
                            value={feed.folder_id || ''}
                            onChange={(e) =>
                              handleMoveFeed(feed.id, e.target.value)
                            }
                            title={t('feeds.moveToFolder')}
                            className="text-xs px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 max-w-[140px]"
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
                            disabled={refreshingFeedId === feed.id}
                            onClick={async () => {
                              setRefreshingFeedId(feed.id);
                              setRefreshedFeedInfo(null);
                              try {
                                const res = await api.refreshFeed(feed.id);
                                onChanged();
                                setRefreshedFeedInfo({
                                  id: feed.id,
                                  added: res?.added || 0,
                                  error: res?.error || null,
                                });
                              } catch (err) {
                                setRefreshedFeedInfo({
                                  id: feed.id,
                                  added: 0,
                                  error: err.message,
                                });
                              } finally {
                                setRefreshingFeedId(null);
                                setTimeout(() => {
                                  setRefreshedFeedInfo((cur) =>
                                    cur?.id === feed.id ? null : cur
                                  );
                                }, 2500);
                              }
                            }}
                            title={t('feeds.refreshFeed')}
                            className="inline-flex items-center gap-1 p-1.5 rounded-lg text-slate-400 hover:text-orange-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
                          >
                            {refreshingFeedId === feed.id ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin text-orange-500" />
                            ) : refreshedFeedInfo?.id === feed.id ? (
                              refreshedFeedInfo.error ? (
                                <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
                              ) : (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                                  {refreshedFeedInfo.added > 0 && (
                                    <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                                      +{refreshedFeedInfo.added}
                                    </span>
                                  )}
                                </>
                              )
                            ) : (
                              <RefreshCw className="w-3.5 h-3.5" />
                            )}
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
                  );
                })}
              </div>
            </>
          )}

          {activeTab === 'folders' && (
            <>
              {/* Create Folder Bar */}
              <form
                onSubmit={handleCreateFolder}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex gap-2"
              >
                <input
                  type="text"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder={t('feeds.folderNamePlaceholder')}
                  className="flex-1 px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-medium cursor-pointer"
                >
                  <FolderPlus className="w-4 h-4" />
                  {t('feeds.createFolder')}
                </button>
              </form>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800">
                {folders.length === 0 ? (
                  <p className="text-xs text-slate-400 p-4 text-center">
                    {t('settings.noFolders')}
                  </p>
                ) : (
                  folders.map((folder) => {
                    const folderFeeds = feeds.filter(
                      (f) => f.folder_id === folder.id
                    );
                    const availableFeeds = feeds.filter(
                      (f) => f.folder_id !== folder.id
                    );
                    const isExpanded = Boolean(expandedFolders[folder.id]);
                    const toggleExpand = () =>
                      setExpandedFolders((prev) => ({
                        ...prev,
                        [folder.id]: !prev[folder.id],
                      }));

                    return (
                      <div key={folder.id}>
                        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                          {editingFolderId === folder.id ? (
                            <div className="flex items-center gap-1.5 flex-1">
                              <input
                                type="text"
                                value={editingFolderName}
                                onChange={(e) =>
                                  setEditingFolderName(e.target.value)
                                }
                                autoFocus
                                className="flex-1 px-2.5 py-1 text-sm rounded-lg border border-orange-500 bg-white dark:bg-slate-800"
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveFolder(folder.id)}
                                className="p-1.5 rounded-lg bg-emerald-500 text-white cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingFolderId(null)}
                                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={toggleExpand}
                                className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer group"
                              >
                                {isExpanded ? (
                                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                                ) : (
                                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                                )}
                                <Folder className="w-4 h-4 text-amber-500 shrink-0" />
                                <span className="text-sm font-medium truncate group-hover:text-orange-500 transition-colors">
                                  {folder.name}
                                </span>
                                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 tabular-nums shrink-0">
                                  {folderFeeds.length} {t('subs.feedsCount')}
                                </span>
                              </button>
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

                        {isExpanded && (
                          <div className="px-3.5 pb-3 pt-1 pl-9 bg-slate-50/70 dark:bg-slate-800/30 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
                            {folderFeeds.length === 0 ? (
                              <p className="text-xs text-slate-400 py-1">
                                {t('subs.emptyFolder')}
                              </p>
                            ) : (
                              <div className="divide-y divide-slate-200/70 dark:divide-slate-800 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/70">
                                {folderFeeds.map((feed) => (
                                  <div
                                    key={feed.id}
                                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3 py-2"
                                  >
                                    <div className="flex items-center gap-2 min-w-0 flex-1">
                                      {feed.favicon_url ? (
                                        <img
                                          src={feed.favicon_url}
                                          alt=""
                                          className="w-3.5 h-3.5 rounded-xs shrink-0 object-contain bg-white"
                                          onError={(e) => {
                                            e.currentTarget.style.display = 'none';
                                          }}
                                        />
                                      ) : (
                                        <Rss className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                                      )}
                                      <span className="text-xs font-medium truncate">
                                        {feed.title}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-1.5 shrink-0">
                                      <select
                                        value={feed.folder_id || ''}
                                        onChange={(e) =>
                                          handleMoveFeed(feed.id, e.target.value)
                                        }
                                        title={t('feeds.moveToFolder')}
                                        className="text-[11px] px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 max-w-[140px]"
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
                                        onClick={() => handleMoveFeed(feed.id, '')}
                                        title={t('subs.removeFromFolder')}
                                        className="p-1 rounded-md text-slate-400 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteFeed(feed.id)}
                                        title={t('feeds.unsubscribe')}
                                        className="p-1 rounded-md text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}

                            {availableFeeds.length > 0 && (
                              <select
                                value=""
                                onChange={(e) => {
                                  if (e.target.value) {
                                    handleMoveFeed(Number(e.target.value), folder.id);
                                  }
                                }}
                                className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 cursor-pointer"
                              >
                                <option value="">+ {t('subs.addFeedToFolder')}</option>
                                {availableFeeds.map((f) => {
                                  const curFolder = folders.find(
                                    (fol) => fol.id === f.folder_id
                                  );
                                  return (
                                    <option key={f.id} value={f.id}>
                                      {f.title}
                                      {curFolder ? ` (${curFolder.name})` : ''}
                                    </option>
                                  );
                                })}
                              </select>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {(() => {
                const uncategorizedFeeds = feeds.filter((f) => !f.folder_id);
                if (uncategorizedFeeds.length === 0) return null;
                const isExpanded = Boolean(expandedFolders.__uncategorized);
                return (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedFolders((prev) => ({
                          ...prev,
                          __uncategorized: !prev.__uncategorized,
                        }))
                      }
                      className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-left cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                        <Rss className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                          {t('feeds.noFolder')}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 tabular-nums">
                          {uncategorizedFeeds.length} {t('subs.feedsCount')}
                        </span>
                      </div>
                    </button>
                    {isExpanded && (
                      <div className="px-3.5 pb-3 pt-1 pl-9 bg-slate-50/70 dark:bg-slate-800/30 border-t border-slate-100 dark:border-slate-800/80">
                        <div className="divide-y divide-slate-200/70 dark:divide-slate-800 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/70">
                          {uncategorizedFeeds.map((feed) => (
                            <div
                              key={feed.id}
                              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3 py-2"
                            >
                              <div className="flex items-center gap-2 min-w-0 flex-1">
                                <Rss className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                                <span className="text-xs font-medium truncate">
                                  {feed.title}
                                </span>
                              </div>
                              <select
                                value=""
                                onChange={(e) => {
                                  if (e.target.value) {
                                    handleMoveFeed(feed.id, e.target.value);
                                  }
                                }}
                                className="text-[11px] px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 max-w-[160px]"
                              >
                                <option value="">{t('feeds.moveToFolder')}...</option>
                                {folders.map((f) => (
                                  <option key={f.id} value={f.id}>
                                    {f.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </>
          )}

          {activeTab === 'opml' && (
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
                    onChange={handleOpmlFile}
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
                {opmlMsg && (
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                    {opmlMsg}
                  </p>
                )}
                {opmlErr && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">
                    {opmlErr}
                  </p>
                )}
                <button
                  type="button"
                  onClick={handleOpmlImport}
                  disabled={opmlLoading || !xml.trim()}
                  className="px-4 py-2 text-sm rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-medium disabled:opacity-50 cursor-pointer"
                >
                  {opmlLoading ? t('opml.importing') : t('opml.importBtn')}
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
          )}
        </div>
      </div>
    </div>
  );
}
