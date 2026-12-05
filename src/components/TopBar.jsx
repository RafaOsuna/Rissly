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
  Globe,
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
  onToggleUnreadOnly,
  sort,
  onToggleSort,
  refreshing,
  onRefreshAll,
  onMarkAllRead,
  theme,
  onToggleTheme,
}) {
  const { lang, setLang, t } = useI18n();

  const viewModes = [
    { id: 'list', icon: LayoutList, title: t('topbar.viewList') },
    { id: 'magazine', icon: Newspaper, title: t('topbar.viewMagazine') },
    { id: 'cards', icon: LayoutGrid, title: t('topbar.viewCards') },
    { id: 'expanded', icon: AlignJustify, title: t('topbar.viewExpanded') },
  ];

  return (
    <header className="h-14 px-3 sm:px-4 flex items-center justify-between gap-2 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shrink-0">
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
        {/* Unread only filter */}
        <button
          type="button"
          onClick={onToggleUnreadOnly}
          title={unreadOnly ? t('topbar.showAll') : t('topbar.unreadOnly')}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
            unreadOnly
              ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Filter className="w-3.5 h-3.5" />
          <span className="hidden xl:inline">
            {unreadOnly ? t('topbar.unreadOnly') : t('topbar.showAll')}
          </span>
        </button>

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

        {/* Refresh */}
        <button
          type="button"
          onClick={onRefreshAll}
          disabled={refreshing}
          title={refreshing ? t('topbar.refreshing') : t('topbar.refreshAll')}
          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-orange-500' : ''}`} />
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

        {/* Language Selector EN / ES */}
        <div
          className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5 text-xs font-semibold"
          title={t('topbar.language')}
        >
          <Globe className="w-3.5 h-3.5 text-slate-400 mx-1.5 hidden sm:block" />
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`px-2 py-1 rounded-md transition cursor-pointer ${
              lang === 'en'
                ? 'bg-white dark:bg-slate-700 text-orange-600 dark:text-orange-400 shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLang('es')}
            className={`px-2 py-1 rounded-md transition cursor-pointer ${
              lang === 'es'
                ? 'bg-white dark:bg-slate-700 text-orange-600 dark:text-orange-400 shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            ES
          </button>
        </div>
      </div>
    </header>
  );
}
