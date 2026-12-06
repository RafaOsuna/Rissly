import React, { useState } from 'react';
import {
  Rss,
  Inbox,
  Star,
  Bookmark,
  History,
  Layers,
  Folder,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  Plus,
  FolderPlus,
  Tag,
  Settings,
  Trash2,
  RefreshCw,
  AlertCircle,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import RisslyLogo from './RisslyLogo.jsx';

export const DEFAULT_SIDEBAR_ITEMS = [
  { id: 'all', visible: true },
  { id: 'unread', visible: true },
  { id: 'starred', visible: true },
  { id: 'read_later', visible: true },
  { id: 'recent', visible: true },
  { id: 'subscriptions', visible: true },
  { id: 'tags', visible: true },
];

export default function Sidebar({
  open,
  onClose,
  overview,
  hideEmpty,
  sidebarItems = DEFAULT_SIDEBAR_ITEMS,
  selection,
  onSelect,
  onOpenAddFeed,
  onCreateFolder,
  onDeleteFolder,
  onDeleteFeed,
  onRefreshFeed,
  onOpenSettings,
}) {
  const { t } = useI18n();
  const [expandedFolders, setExpandedFolders] = useState({});
  const [tagsExpanded, setTagsExpanded] = useState(true);
  const [addingFolder, setAddingFolder] = useState(false);
  const [folderName, setFolderName] = useState('');

  const { folders = [], feeds = [], tags = [], counts = {} } = overview;

  const toggleFolder = (id) => {
    setExpandedFolders((prev) => ({ ...prev, [id]: !(prev[id] ?? true) }));
  };

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    if (!folderName.trim()) return;
    await onCreateFolder(folderName.trim());
    setFolderName('');
    setAddingFolder(false);
  };

  const smartItems = [
    { id: 'all', label: t('nav.allArticles'), icon: Layers, count: counts.all },
    { id: 'unread', label: t('nav.unread'), icon: Inbox, count: counts.unread, highlight: true },
    { id: 'starred', label: t('nav.starred'), icon: Star, count: counts.starred },
    { id: 'read_later', label: t('nav.readLater'), icon: Bookmark, count: counts.read_later },
    { id: 'recent', label: t('nav.recentlyRead'), icon: History, count: null },
  ];

  const uncategorizedFeeds = feeds.filter(
    (f) => !f.folder_id && (!hideEmpty || (f.unread_count || 0) > 0)
  );

  const isSelected = (type, id) => selection.type === type && selection.id === id;

  const renderFeedRow = (feed, indented = false) => {
    const active = isSelected('feed', feed.id);
    return (
      <div
        key={feed.id}
        className={`group flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm cursor-pointer transition-colors ${
          indented ? 'ml-4' : ''
        } ${
          active
            ? 'bg-orange-500/12 text-orange-600 dark:text-orange-400 font-medium'
            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
        }`}
        onClick={() => onSelect({ type: 'feed', id: feed.id, label: feed.title })}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {feed.favicon_url ? (
            <img
              src={feed.favicon_url}
              alt=""
              className="w-4 h-4 rounded-sm shrink-0 object-contain bg-white"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            <Rss className="w-3.5 h-3.5 text-orange-500 shrink-0" />
          )}
          <span className="truncate">{feed.title}</span>
          {feed.fetch_error && (
            <span title={`${t('feeds.fetchError')}: ${feed.fetch_error}`}>
              <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0 ml-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRefreshFeed(feed.id);
            }}
            title={t('feeds.refreshFeed')}
            className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition"
          >
            <RefreshCw className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (window.confirm(t('feeds.deleteConfirm'))) {
                onDeleteFeed(feed.id);
              }
            }}
            title={t('feeds.unsubscribe')}
            className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-rose-100 dark:hover:bg-rose-900/40 text-slate-400 hover:text-rose-600 transition"
          >
            <Trash2 className="w-3 h-3" />
          </button>
          {feed.unread_count > 0 && (
            <span
              className={`text-xs px-1.5 py-0.5 rounded-full font-medium tabular-nums ${
                active
                  ? 'bg-orange-500 text-white'
                  : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {feed.unread_count}
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-68 shrink-0 flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-transform duration-200 ${
          open ? 'translate-x-0' : '-translate-x-full lg:hidden'
        }`}
      >
        {/* Brand Header */}
        <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <RisslyLogo size={32} className="shadow-sm shadow-orange-500/25 rounded-xl shrink-0" />
            <div>
              <span className="font-bold text-base tracking-tight text-slate-900 dark:text-white">
                Rissly
              </span>
              <span className="ml-1.5 text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400">
                RSS
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Primary Action */}
        <div className="p-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAddFeed}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-[0.99] text-white font-medium text-sm shadow-sm shadow-orange-500/20 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {t('nav.addFeed')}
          </button>
        </div>

        {/* Scrollable Navigation (customizable order & visibility) */}
        <div className="flex-1 overflow-y-auto px-2.5 pb-4 space-y-3">
          {sidebarItems
            .filter((item) => item.visible)
            .map((item) => {
              const smartItem = smartItems.find((s) => s.id === item.id);
              if (smartItem) {
                const Icon = smartItem.icon;
                const active = isSelected('view', smartItem.id);
                return (
                  <button
                    key={smartItem.id}
                    type="button"
                    onClick={() =>
                      onSelect({
                        type: 'view',
                        id: smartItem.id,
                        label: smartItem.label,
                      })
                    }
                    className={`w-full flex items-center justify-between rounded-lg px-2.5 py-2 text-sm transition-colors cursor-pointer ${
                      active
                        ? 'bg-orange-500/12 text-orange-600 dark:text-orange-400 font-semibold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon
                        className={`w-4 h-4 ${
                          active
                            ? 'text-orange-500'
                            : smartItem.id === 'starred'
                              ? 'text-amber-500'
                              : 'text-slate-400 dark:text-slate-500'
                        }`}
                      />
                      {smartItem.label}
                    </span>
                    {smartItem.count !== null && smartItem.count > 0 && (
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium tabular-nums ${
                          active
                            ? 'bg-orange-500 text-white'
                            : smartItem.highlight
                              ? 'bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400'
                              : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {smartItem.count}
                      </span>
                    )}
                  </button>
                );
              }

              if (item.id === 'subscriptions') {
                return (
                  <div key="subscriptions" className="pt-2">
                    <div className="flex items-center justify-between px-2.5 mb-1.5">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        {t('nav.subscriptions')}
                      </span>
                      <button
                        type="button"
                        onClick={() => setAddingFolder((v) => !v)}
                        title={t('nav.newFolder')}
                        className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                      >
                        <FolderPlus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {addingFolder && (
                      <form onSubmit={handleCreateFolder} className="px-1.5 mb-2 flex gap-1">
                        <input
                          type="text"
                          value={folderName}
                          onChange={(e) => setFolderName(e.target.value)}
                          placeholder={t('feeds.folderNamePlaceholder')}
                          autoFocus
                          className="flex-1 min-w-0 text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                        <button
                          type="submit"
                          className="text-xs px-2.5 py-1.5 rounded-lg bg-orange-500 text-white font-medium hover:bg-orange-600 cursor-pointer"
                        >
                          {t('feeds.createFolder')}
                        </button>
                      </form>
                    )}

                    <div className="space-y-1">
                      {folders.map((folder) => {
                        const allFolderFeeds = feeds.filter((f) => f.folder_id === folder.id);
                        const folderUnread = allFolderFeeds.reduce(
                          (sum, f) => sum + (f.unread_count || 0),
                          0
                        );
                        if (hideEmpty && folderUnread === 0) return null;
                        const folderFeeds = hideEmpty
                          ? allFolderFeeds.filter((f) => (f.unread_count || 0) > 0)
                          : allFolderFeeds;
                        const isExpanded = expandedFolders[folder.id] ?? true;
                        const active = isSelected('folder', folder.id);

                        return (
                          <div key={folder.id}>
                            <div
                              className={`group flex items-center justify-between rounded-lg px-2 py-1.5 text-sm cursor-pointer transition-colors ${
                                active
                                  ? 'bg-orange-500/12 text-orange-600 dark:text-orange-400 font-semibold'
                                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                              }`}
                              onClick={() =>
                                onSelect({
                                  type: 'folder',
                                  id: folder.id,
                                  label: folder.name,
                                })
                              }
                            >
                              <div className="flex items-center gap-1.5 min-w-0">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleFolder(folder.id);
                                  }}
                                  className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400"
                                >
                                  {isExpanded ? (
                                    <ChevronDown className="w-3.5 h-3.5" />
                                  ) : (
                                    <ChevronRight className="w-3.5 h-3.5" />
                                  )}
                                </button>
                                {isExpanded ? (
                                  <FolderOpen className="w-4 h-4 text-amber-500 shrink-0" />
                                ) : (
                                  <Folder className="w-4 h-4 text-amber-500 shrink-0" />
                                )}
                                <span className="truncate font-medium">{folder.name}</span>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (window.confirm(t('feeds.deleteFolderConfirm'))) {
                                      onDeleteFolder(folder.id);
                                    }
                                  }}
                                  className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-rose-100 dark:hover:bg-rose-900/40 text-slate-400 hover:text-rose-600"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                                {folderUnread > 0 && (
                                  <span className="text-xs px-1.5 py-0.5 rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium tabular-nums">
                                    {folderUnread}
                                  </span>
                                )}
                              </div>
                            </div>
                            {isExpanded && (
                              <div className="mt-0.5 space-y-0.5">
                                {folderFeeds.map((f) => renderFeedRow(f, true))}
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {uncategorizedFeeds.length > 0 && (
                        <div className="pt-1 space-y-0.5">
                          {uncategorizedFeeds.map((f) => renderFeedRow(f, false))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              }

              if (item.id === 'tags' && tags.length > 0) {
                return (
                  <div key="tags" className="pt-2">
                    <button
                      type="button"
                      onClick={() => setTagsExpanded((v) => !v)}
                      className="w-full flex items-center justify-between px-2.5 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
                    >
                      <span>{t('nav.tags')}</span>
                      {tagsExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                    </button>
                    {tagsExpanded && (
                      <div className="space-y-0.5">
                        {tags.map((tag) => {
                          const active = isSelected('tag', tag.id);
                          return (
                            <button
                              key={tag.id}
                              type="button"
                              onClick={() =>
                                onSelect({
                                  type: 'tag',
                                  id: tag.id,
                                  label: `#${tag.name}`,
                                })
                              }
                              className={`w-full flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm transition-colors cursor-pointer ${
                                active
                                  ? 'bg-orange-500/12 text-orange-600 dark:text-orange-400 font-medium'
                                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                              }`}
                            >
                              <span className="flex items-center gap-2 truncate">
                                <Tag
                                  className="w-3.5 h-3.5 shrink-0"
                                  style={{ color: tag.color }}
                                />
                                <span className="truncate">{tag.name}</span>
                              </span>
                              {tag.article_count > 0 && (
                                <span className="text-xs text-slate-400 tabular-nums">
                                  {tag.article_count}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              return null;
            })}
        </div>

        {/* Footer Tools */}
        <div className="p-2.5 border-t border-slate-200 dark:border-slate-800 shrink-0 bg-slate-50/70 dark:bg-slate-900/90">
          <button
            type="button"
            onClick={onOpenSettings}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
          >
            <Settings className="w-4 h-4" />
            {t('nav.settings')}
          </button>
        </div>
      </aside>
    </>
  );
}
