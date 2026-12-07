import React from 'react';
import {
  Menu,
  Search,
  RefreshCw,
  CheckCheck,
  LayoutList,
  Newspaper,
  LayoutGrid,
  AlignJustify,
  Sun,
  Moon,
  Filter,
  ArrowUpDown,
  PanelRight,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';

export default function TopBar({
  title,
  sidebarOpen,
  onToggleSidebar,
  searchQuery,
  onSearchChange,
  searchInputRef,
  viewMode,
  onViewModeChange,
  unreadOnly,
  onSetUnreadOnly,
  sort,
  onToggleSort,
  refreshing,
  refreshProgress,
  onRefreshAll,
  onMarkAllRead,
  showReadingPane,
  onToggleReadingPane,
  theme,
  onToggleTheme,
}) {
  const { t } = useI18n();

  const viewModes = [
    { id: 'list', icon: LayoutList, title: t('topbar.viewList') },
    { id: 'magazine', icon: Newspaper, title: t('topbar.viewMagazine') },
    { id: 'cards', icon: LayoutGrid, title: t('topbar.viewCards') },
    { id: 'expanded', icon: AlignJustify, title: t('topbar.viewExpanded') },
  ];

  return (
    <header className="rissly-topbar h-14 px-3 sm:px-4 flex items-center justify-between gap-2 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shrink-0">
      {/* Left: Sidebar toggle + Current View Title */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          aria-label="Toggle sidebar"
        >
          <Menu className="w-4 h-4" />
        </button>
        <h1 className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white truncate max-w-[140px] sm:max-w-[220px]">
          {title}
        </h1>
      </div>

      {/* Center: Search bar */}
      <div className="flex-1 max-w-md relative hidden sm:block">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          ref={searchInputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t('topbar.searchPlaceholder')}
          className="w-full pl-9 pr-8 py-1.5 text-sm rounded-xl bg-slate-100 dark:bg-slate-800/90 border border-transparent focus:border-orange-500 focus:bg-white dark:focus:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none transition"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Right: Controls */}
      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
        {/* Unread / All segmented filter */}
        <div
          className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-xs font-medium"
          role="group"
          aria-label={t('topbar.unreadOnly')}
        >
          <button
            type="button"
            onClick={() => onSetUnreadOnly(false)}
            title={t('topbar.showAll')}
            className={`px-2 py-1 rounded-md transition cursor-pointer ${
              !unreadOnly
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <span className="hidden xl:inline">{t('topbar.showAll')}</span>
            <span className="xl:hidden">All</span>
          </button>
          <button
            type="button"
            onClick={() => onSetUnreadOnly(true)}
            title={t('topbar.unreadOnly')}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md transition cursor-pointer ${
              unreadOnly
                ? 'bg-orange-500 text-white shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Filter className="w-3 h-3" />
            <span className="hidden xl:inline">{t('topbar.unreadOnly')}</span>
          </button>
        </div>

        {/* Sort */}
        <button
          type="button"
          onClick={onToggleSort}
          title={sort === 'newest' ? t('topbar.sortNewest') : t('topbar.sortOldest')}
          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
        >
          <ArrowUpDown className="w-4 h-4" />
        </button>

        {/* View Mode Switcher */}
        <div className="hidden md:flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg">
          {viewModes.map((vm) => {
            const Icon = vm.icon;
            const active = viewMode === vm.id;
            return (
              <button
                key={vm.id}
                type="button"
                onClick={() => onViewModeChange(vm.id)}
                title={vm.title}
                className={`p-1.5 rounded-md transition cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-slate-700 text-orange-500 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            );
          })}
        </div>

        {/* Mark all read */}
        <button
          type="button"
          onClick={onMarkAllRead}
          title={t('topbar.markAllRead')}
          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
        >
          <CheckCheck className="w-4 h-4" />
        </button>

        {/* Refresh with live progress */}
        <button
          type="button"
          onClick={onRefreshAll}
          disabled={refreshing}
          title={
            refreshing && refreshProgress
              ? t('topbar.refreshProgress', {
                  done: refreshProgress.completed,
                  total: refreshProgress.total,
                  left: refreshProgress.total - refreshProgress.completed,
                })
              : refreshing
                ? t('topbar.refreshing')
                : t('topbar.refreshAll')
          }
          className={`flex items-center gap-1.5 p-2 rounded-lg transition cursor-pointer disabled:opacity-80 ${
            refreshing
              ? 'bg-orange-500/12 text-orange-600 dark:text-orange-400 px-2.5'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <RefreshCw
            className={`w-4 h-4 shrink-0 ${refreshing ? 'animate-spin text-orange-500' : ''}`}
          />
          {refreshing && refreshProgress && (
            <span className="text-xs font-medium tabular-nums whitespace-nowrap">
              {refreshProgress.completed}/{refreshProgress.total}
            </span>
          )}
        </button>

        {/* Toggle right-hand reading pane */}
        <button
          type="button"
          onClick={onToggleReadingPane}
          title={t('topbar.toggleReadingPane')}
          className={`hidden lg:flex p-2 rounded-lg transition cursor-pointer ${
            showReadingPane
              ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <PanelRight className="w-4 h-4" />
        </button>

        {/* Theme toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? t('topbar.themeLight') : t('topbar.themeDark')}
          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4" />
          )}
        </button>
      </div>
    </header>
  );
}
