import React, { useState, useEffect, useCallback, useRef } from 'react';
import Sidebar, { DEFAULT_SIDEBAR_ITEMS } from './components/Sidebar.jsx';
import TopBar from './components/TopBar.jsx';
import ArticleList from './components/ArticleList.jsx';
import ArticleReader, { DEFAULT_SHARE_OPTIONS } from './components/ArticleReader.jsx';
import AuthPage from './components/AuthPage.jsx';
import SubscriptionManagerModal from './components/SubscriptionManagerModal.jsx';
import DiscoverModal from './components/DiscoverModal.jsx';
import PodcastPlayer from './components/PodcastPlayer.jsx';
import { AddFeedModal, SettingsModal } from './components/Modals.jsx';
import { api } from './api/client.js';
import { useI18n } from './i18n/index.jsx';
import { updateFaviconUnreadCount } from './utils/faviconBadge.js';

export default function App() {
  const { t, setLang } = useI18n();
  const [authState, setAuthState] = useState({
    loading: true,
    user: null,
    hasUsers: true,
    googleEnabled: false,
    registrationOpen: true,
    registrationMode: 'open',
  });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [overview, setOverview] = useState({
    folders: [],
    feeds: [],
    tags: [],
    counts: {},
    settings: {},
  });

  const [selection, setSelection] = useState({
    type: 'view',
    id: 'all',
    label: '',
  });
  const [viewMode, setViewMode] = useState(
    () => localStorage.getItem('rissly_view') || 'magazine'
  );
  const [theme, setTheme] = useState(
    () => localStorage.getItem('rissly_theme') || 'light'
  );
  const [uiStyle, setUiStyle] = useState(
    () => localStorage.getItem('rissly_ui_style') || 'bento'
  );
  const [accentColor, setAccentColor] = useState(
    () => localStorage.getItem('rissly_accent') || 'orange'
  );
  const [readerFont, setReaderFont] = useState(
    () => localStorage.getItem('rissly_font') || 'sans'
  );
  const [readerTheme, setReaderTheme] = useState(
    () => localStorage.getItem('rissly_reader_theme') || 'default'
  );
  const [readerFontSize, setReaderFontSize] = useState(
    () => Number(localStorage.getItem('rissly_font_size')) || 16
  );
  const [hideEmpty, setHideEmpty] = useState(
    () => localStorage.getItem('rissly_hide_empty') === 'true'
  );
  const [sidebarItems, setSidebarItems] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('rissly_sidebar_items') || 'null');
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch {
      // ignore
    }
    return DEFAULT_SIDEBAR_ITEMS;
  });
  const [shareOptions, setShareOptions] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('rissly_share_options') || 'null');
      if (Array.isArray(saved)) return saved;
    } catch {
      // ignore
    }
    return DEFAULT_SHARE_OPTIONS;
  });
  const [showReadingPane, setShowReadingPane] = useState(
    () => localStorage.getItem('rissly_show_pane') !== 'false'
  );
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const saved = Number(localStorage.getItem('rissly_sidebar_width'));
    return saved >= 200 && saved <= 480 ? saved : 272;
  });
  const [isResizingSidebar, setIsResizingSidebar] = useState(false);
  const [listWidth, setListWidth] = useState(() => {
    const saved = Number(localStorage.getItem('rissly_list_width'));
    return saved >= 260 && saved <= 900 ? saved : 440;
  });
  const [isResizing, setIsResizing] = useState(false);
  const [unreadOnly, setUnreadOnly] = useState(
    () => localStorage.getItem('rissly_unread_only') !== 'false'
  );
  const [autoNextFeed, setAutoNextFeed] = useState(
    () => localStorage.getItem('rissly_auto_next_feed') === 'true'
  );
  const [autoNextFolder, setAutoNextFolder] = useState(
    () => localStorage.getItem('rissly_auto_next_folder') === 'true'
  );
  const [sort, setSort] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');

  const [articles, setArticles] = useState([]);
  const [loadingArticles, setLoadingArticles] = useState(true);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshProgress, setRefreshProgress] = useState(null);
  const [fetchingFull, setFetchingFull] = useState(false);
  const [playingEpisode, setPlayingEpisode] = useState(null);
  const [isEpisodePlaying, setIsEpisodePlaying] = useState(false);
  const [isOffline, setIsOffline] = useState(
    () => typeof navigator !== 'undefined' && navigator.onLine === false
  );

  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const [activeModal, setActiveModal] = useState(null);
  const searchInputRef = useRef(null);
  const splitContainerRef = useRef(null);
  const initialPollDoneRef = useRef(false);

  // Sync dark mode & accent color on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('rissly_theme', theme);
  }, [theme]);

  useEffect(() => {
    const unread = authState.user ? Number(overview.counts?.unread) || 0 : 0;
    updateFaviconUnreadCount(unread);
  }, [authState.user, overview.counts?.unread]);

  useEffect(() => {
    document.documentElement.setAttribute('data-ui-style', uiStyle);
    localStorage.setItem('rissly_ui_style', uiStyle);
  }, [uiStyle]);

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', accentColor);
    localStorage.setItem('rissly_accent', accentColor);
  }, [accentColor]);

  useEffect(() => {
    localStorage.setItem('rissly_view', viewMode);
  }, [viewMode]);

  useEffect(() => {
    localStorage.setItem('rissly_font', readerFont);
  }, [readerFont]);

  useEffect(() => {
    localStorage.setItem('rissly_reader_theme', readerTheme);
  }, [readerTheme]);

  useEffect(() => {
    localStorage.setItem('rissly_font_size', String(readerFontSize));
  }, [readerFontSize]);

  useEffect(() => {
    localStorage.setItem('rissly_hide_empty', String(hideEmpty));
  }, [hideEmpty]);

  useEffect(() => {
    localStorage.setItem('rissly_sidebar_items', JSON.stringify(sidebarItems));
  }, [sidebarItems]);

  useEffect(() => {
    localStorage.setItem('rissly_share_options', JSON.stringify(shareOptions));
  }, [shareOptions]);

  useEffect(() => {
    localStorage.setItem('rissly_show_pane', String(showReadingPane));
  }, [showReadingPane]);

  useEffect(() => {
    localStorage.setItem('rissly_sidebar_width', String(sidebarWidth));
  }, [sidebarWidth]);

  useEffect(() => {
    localStorage.setItem('rissly_list_width', String(listWidth));
  }, [listWidth]);

  const startSidebarResize = useCallback(
    (e) => {
      e.preventDefault();
      setIsResizingSidebar(true);
      const startX = e.clientX;
      const startWidth = sidebarWidth;

      const onMouseMove = (moveEvent) => {
        const next = Math.min(
          480,
          Math.max(200, startWidth + (moveEvent.clientX - startX))
        );
        setSidebarWidth(next);
      };

      const onMouseUp = () => {
        setIsResizingSidebar(false);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
      };

      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    },
    [sidebarWidth]
  );

  useEffect(() => {
    localStorage.setItem('rissly_unread_only', String(unreadOnly));
  }, [unreadOnly]);

  useEffect(() => {
    localStorage.setItem('rissly_auto_next_feed', String(autoNextFeed));
  }, [autoNextFeed]);

  useEffect(() => {
    localStorage.setItem('rissly_auto_next_folder', String(autoNextFolder));
  }, [autoNextFolder]);

  const startResize = useCallback((e) => {
    e.preventDefault();
    setIsResizing(true);
    const startX = e.clientX;
    const startWidth = listWidth;
    const maxWidth = Math.max(
      340,
      (splitContainerRef.current?.clientWidth || 1000) - 320
    );

    const onMouseMove = (moveEvent) => {
      const next = Math.min(
        maxWidth,
        Math.max(260, startWidth + (moveEvent.clientX - startX))
      );
      setListWidth(next);
    };

    const onMouseUp = () => {
      setIsResizing(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }, [listWidth]);

  const loadOverview = useCallback(async () => {
    if (!authState.user) return;
    try {
      const data = await api.getOverview();
      setOverview(data);
      const s = data?.settings || {};
      if (s.language) setLang(s.language);
      if (s.theme) setTheme(s.theme);
      setUiStyle(s.ui_style || 'bento');
      if (s.accent_color) setAccentColor(s.accent_color);
      if (s.view_mode) setViewMode(s.view_mode);
      if (s.reader_font) setReaderFont(s.reader_font);
      setReaderTheme(s.reader_theme || 'default');
      if (s.reader_font_size) setReaderFontSize(Number(s.reader_font_size) || 16);
      if (s.hide_empty !== undefined) setHideEmpty(s.hide_empty === 'true');
      if (s.show_reading_pane !== undefined) {
        setShowReadingPane(s.show_reading_pane !== 'false');
      }
      if (s.auto_next_feed !== undefined) {
        setAutoNextFeed(s.auto_next_feed === 'true');
      }
      if (s.auto_next_folder !== undefined) {
        setAutoNextFolder(s.auto_next_folder === 'true');
      }
      if (s.sidebar_items) {
        try {
          setSidebarItems(JSON.parse(s.sidebar_items));
        } catch {
          setSidebarItems(DEFAULT_SIDEBAR_ITEMS);
        }
      } else {
        setSidebarItems(DEFAULT_SIDEBAR_ITEMS);
      }
      if (s.share_options) {
        try {
          setShareOptions(JSON.parse(s.share_options));
        } catch {
          setShareOptions(DEFAULT_SHARE_OPTIONS);
        }
      } else {
        setShareOptions(DEFAULT_SHARE_OPTIONS);
      }
    } catch (err) {
      console.error('Overview error:', err);
    }
  }, [authState.user, setLang]);

  const loadArticles = useCallback(async () => {
    if (!authState.user) return;
    setLoadingArticles(true);
    try {
      const params = {
        sort,
        unreadOnly: unreadOnly ? 'true' : undefined,
        q: searchQuery.trim() || undefined,
      };
      if (selection.type === 'view') {
        params.view = selection.id;
      } else if (selection.type === 'feed') {
        params.feedId = selection.id;
      } else if (selection.type === 'folder') {
        params.folderId = selection.id;
      } else if (selection.type === 'tag') {
        params.tagId = selection.id;
      }

      const data = await api.getArticles(params);
      setArticles(data.articles || []);
    } catch (err) {
      console.error('Articles error:', err);
    } finally {
      setLoadingArticles(false);
    }
  }, [authState.user, selection, sort, unreadOnly, searchQuery]);

  useEffect(() => {
    const onUnauthorized = () => {
      setAuthState((prev) => ({ ...prev, user: null }));
    };
    window.addEventListener('rissly:unauthorized', onUnauthorized);
    return () => window.removeEventListener('rissly:unauthorized', onUnauthorized);
  }, []);

  useEffect(() => {
    api
      .getAuthMe()
      .then((res) => {
        setAuthState({
          loading: false,
          user: res.user || null,
          hasUsers: res.hasUsers,
          googleEnabled: res.googleEnabled,
          registrationOpen: res.registrationOpen !== false,
          registrationMode:
            res.registrationMode || (res.registrationOpen === false ? 'approval' : 'open'),
        });
      })
      .catch(() => {
        setAuthState((prev) => ({ ...prev, loading: false }));
      });
  }, []);

  useEffect(() => {
    if (!authState.user) return;
    const tmr = setTimeout(() => {
      loadOverview();
      loadArticles();
    }, 3000);
    return () => clearTimeout(tmr);
  }, [authState.user?.id]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadArticles();
    }, searchQuery ? 200 : 0);
    return () => clearTimeout(timer);
  }, [loadArticles, searchQuery]);

  // On brand-new empty DB, poll once after 2.5s so background starter fetch appears
  useEffect(() => {
    if (
      !initialPollDoneRef.current &&
      !loadingArticles &&
      articles.length === 0 &&
      (overview.counts?.all || 0) === 0 &&
      overview.feeds.length > 0
    ) {
      initialPollDoneRef.current = true;
      const tmr = setTimeout(() => {
        loadOverview();
        loadArticles();
      }, 2500);
      return () => clearTimeout(tmr);
    }
  }, [loadingArticles, articles.length, overview.counts?.all, overview.feeds.length, loadOverview, loadArticles]);

  const refreshFeedIds = useCallback(
    async (feedIds) => {
      if (refreshing || !feedIds || feedIds.length === 0) return;

      setRefreshing(true);
      setRefreshProgress({ completed: 0, total: feedIds.length });
      let completed = 0;

      try {
        const batchSize = 3;
        for (let i = 0; i < feedIds.length; i += batchSize) {
          const batch = feedIds.slice(i, i + batchSize);
          await Promise.all(
            batch.map(async (id) => {
              try {
                await api.refreshFeed(id);
              } catch {
                // ignore individual feed errors
              } finally {
                completed++;
                setRefreshProgress({ completed, total: feedIds.length });
              }
            })
          );
        }
        await Promise.all([loadOverview(), loadArticles()]);
      } finally {
        setRefreshing(false);
        setRefreshProgress(null);
      }
    },
    [refreshing, loadOverview, loadArticles]
  );

  const handleRefreshAll = useCallback(async () => {
    await refreshFeedIds((overview.feeds || []).map((f) => f.id));
  }, [refreshFeedIds, overview.feeds]);

  const handleRefreshAllRef = useRef(handleRefreshAll);
  handleRefreshAllRef.current = handleRefreshAll;

  // Periodically refresh feeds according to refresh_interval setting (minutes)
  useEffect(() => {
    if (!authState.user || overview.feeds.length === 0) return;
    const minutes = Number(overview.settings?.refresh_interval ?? 15);
    if (!Number.isFinite(minutes) || minutes <= 0) return;
    const timer = setInterval(() => {
      handleRefreshAllRef.current?.();
    }, minutes * 60 * 1000);
    return () => clearInterval(timer);
  }, [authState.user, overview.feeds.length, overview.settings?.refresh_interval]);

  const handleRefreshFeed = useCallback(
    async (feedId) => {
      await refreshFeedIds([feedId]);
    },
    [refreshFeedIds]
  );

  const handleRefreshFolder = useCallback(
    async (folderId) => {
      const folderFeedIds = (overview.feeds || [])
        .filter((f) => f.folder_id === folderId)
        .map((f) => f.id);
      await refreshFeedIds(folderFeedIds);
    },
    [refreshFeedIds, overview.feeds]
  );

  const handleFetchFull = useCallback(async (article, silent = false) => {
    setFetchingFull(true);
    try {
      const res = await api.fetchFullArticle(article.id);
      setSelectedArticle((prev) =>
        prev?.id === article.id
          ? { ...prev, full_content: res.full_content, reading_time: res.reading_time }
          : prev
      );
      setArticles((prev) =>
        prev.map((a) =>
          a.id === article.id
            ? { ...a, full_content: res.full_content, reading_time: res.reading_time }
            : a
        )
      );
    } catch (err) {
      if (!silent) alert(err.message);
    } finally {
      setFetchingFull(false);
    }
  }, []);

  const handleSelectArticle = useCallback(
    async (article) => {
      setSelectedArticle(article);
      const markOnOpen = overview.settings?.mark_read_on_open !== 'false';
      if (markOnOpen && !article.is_read) {
        setArticles((prev) =>
          prev.map((a) => (a.id === article.id ? { ...a, is_read: true } : a))
        );
        setSelectedArticle((prev) =>
          prev?.id === article.id ? { ...prev, is_read: true } : prev
        );
        await api.updateArticle(article.id, { is_read: true });
        loadOverview();
      }

      // Auto-fetch full content if RSS feed only provided a short teaser
      const rawText = (article.content || article.summary || '').replace(/<[^>]+>/g, '').trim();
      if (article.url && !article.full_content && rawText.length < 450) {
        handleFetchFull(article, true);
      }
    },
    [overview.settings, loadOverview, handleFetchFull]
  );

  const handleCloseReader = useCallback(() => {
    setSelectedArticle(null);
    if (unreadOnly || (selection.type === 'view' && selection.id === 'unread')) {
      setArticles((prev) => prev.filter((a) => !a.is_read));
    }
  }, [unreadOnly, selection]);

  const handleToggleRead = useCallback(
    async (article) => {
      const next = !article.is_read;
      setArticles((prev) =>
        prev.map((a) => (a.id === article.id ? { ...a, is_read: next } : a))
      );
      setSelectedArticle((prev) =>
        prev?.id === article.id ? { ...prev, is_read: next } : prev
      );
      await api.updateArticle(article.id, { is_read: next });
      loadOverview();
    },
    [loadOverview]
  );

  const handleToggleStar = useCallback(
    async (article) => {
      const next = !article.is_starred;
      setArticles((prev) =>
        prev.map((a) => (a.id === article.id ? { ...a, is_starred: next } : a))
      );
      setSelectedArticle((prev) =>
        prev?.id === article.id ? { ...prev, is_starred: next } : prev
      );
      await api.updateArticle(article.id, { is_starred: next });
      loadOverview();
    },
    [loadOverview]
  );

  const handleToggleReadLater = useCallback(
    async (article) => {
      const next = !article.is_read_later;
      setArticles((prev) =>
        prev.map((a) => (a.id === article.id ? { ...a, is_read_later: next } : a))
      );
      setSelectedArticle((prev) =>
        prev?.id === article.id ? { ...prev, is_read_later: next } : prev
      );
      await api.updateArticle(article.id, { is_read_later: next });
      loadOverview();
    },
    [loadOverview]
  );

  const handleAddTag = async (articleId, payload) => {
    const res = await api.addArticleTag(articleId, payload);
    setArticles((prev) =>
      prev.map((a) => (a.id === articleId ? { ...a, tags: res.tags } : a))
    );
    setSelectedArticle((prev) =>
      prev?.id === articleId ? { ...prev, tags: res.tags } : prev
    );
    loadOverview();
  };

  const handleRemoveTag = async (articleId, tagId) => {
    await api.removeArticleTag(articleId, tagId);
    setArticles((prev) =>
      prev.map((a) =>
        a.id === articleId
          ? { ...a, tags: (a.tags || []).filter((tg) => tg.id !== tagId) }
          : a
      )
    );
    setSelectedArticle((prev) =>
      prev?.id === articleId
        ? { ...prev, tags: (prev.tags || []).filter((tg) => tg.id !== tagId) }
        : prev
    );
    loadOverview();
  };

  const handleMarkAllRead = async () => {
    const payload = {};
    if (selection.type === 'feed') payload.feedId = selection.id;
    else if (selection.type === 'folder') payload.folderId = selection.id;
    else if (selection.type === 'tag') payload.tagId = selection.id;
    await api.markAllRead(payload);
    setArticles((prev) => prev.map((a) => ({ ...a, is_read: true })));

    if (selection.type === 'feed' && autoNextFeed) {
      const feedsList = overview.feeds || [];
      const curIdx = feedsList.findIndex((f) => f.id === selection.id);
      const ordered =
        curIdx >= 0
          ? [...feedsList.slice(curIdx + 1), ...feedsList.slice(0, curIdx)]
          : feedsList;
      const nextFeed = ordered.find(
        (f) => f.id !== selection.id && (f.unread_count || 0) > 0
      );
      if (nextFeed) {
        setUnreadOnly(true);
        setSelectedArticle(null);
        setSelection({ type: 'feed', id: nextFeed.id, label: nextFeed.title });
      }
    } else if (selection.type === 'folder' && autoNextFolder) {
      const foldersList = overview.folders || [];
      const feedsList = overview.feeds || [];
      const curIdx = foldersList.findIndex((fol) => fol.id === selection.id);
      const ordered =
        curIdx >= 0
          ? [...foldersList.slice(curIdx + 1), ...foldersList.slice(0, curIdx)]
          : foldersList;
      const nextFolder = ordered.find((fol) => {
        if (fol.id === selection.id) return false;
        return feedsList.some(
          (f) => f.folder_id === fol.id && (f.unread_count || 0) > 0
        );
      });
      if (nextFolder) {
        setUnreadOnly(true);
        setSelectedArticle(null);
        setSelection({
          type: 'folder',
          id: nextFolder.id,
          label: nextFolder.name,
        });
      } else {
        setSelectedArticle(null);
        setSelection({
          type: 'view',
          id: 'all',
          label: t('nav.allArticles'),
        });
      }
    }

    loadOverview();
  };

  // Keyboard Shortcuts (Google Reader / Inoreader style)
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') {
        if (e.key === 'Escape') e.target.blur();
        return;
      }

      if (e.key === 'Escape') {
        if (activeModal) setActiveModal(null);
        else handleCloseReader();
        return;
      }

      if (activeModal) return;

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === '?') {
        e.preventDefault();
        setActiveModal('settings-shortcuts');
      } else if (e.key === 'r') {
        handleRefreshAll();
      } else if (e.key === 'j' || e.key === 'k') {
        if (articles.length === 0) return;
        const idx = articles.findIndex((a) => a.id === selectedArticle?.id);
        const nextIdx =
          e.key === 'j'
            ? Math.min(articles.length - 1, idx + 1)
            : Math.max(0, idx <= 0 ? 0 : idx - 1);
        handleSelectArticle(articles[nextIdx]);
      } else if (e.key === 'm' && selectedArticle) {
        handleToggleRead(selectedArticle);
      } else if (e.key === 's' && selectedArticle) {
        handleToggleStar(selectedArticle);
      } else if (e.key === 'b' && selectedArticle) {
        handleToggleReadLater(selectedArticle);
      } else if ((e.key === 'o' || e.key === 'v') && selectedArticle?.url) {
        window.open(selectedArticle.url, '_blank', 'noopener,noreferrer');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeModal,
    articles,
    selectedArticle,
    handleRefreshAll,
    handleSelectArticle,
    handleCloseReader,
    handleToggleRead,
    handleToggleStar,
    handleToggleReadLater,
  ]);

  const currentTitle =
    selection.type === 'view'
      ? {
          all: t('nav.allArticles'),
          unread: t('nav.unread'),
          starred: t('nav.starred'),
          read_later: t('nav.readLater'),
          recent: t('nav.recentlyRead'),
        }[selection.id] || t('nav.allArticles')
      : selection.label;

  const isUnreadFilter =
    unreadOnly || (selection.type === 'view' && selection.id === 'unread');
  const visibleArticles = isUnreadFilter
    ? articles.filter((a) => !a.is_read)
    : articles;

  const nextUnreadArticle = (() => {
    if (!selectedArticle || articles.length === 0) return null;
    const idx = articles.findIndex((a) => a.id === selectedArticle.id);
    const ordered =
      idx >= 0
        ? [...articles.slice(idx + 1), ...articles.slice(0, idx)]
        : articles;
    return ordered.find((a) => a.id !== selectedArticle.id && !a.is_read) || null;
  })();

  const nextUnreadFolder = (() => {
    if (nextUnreadArticle || !selectedArticle) return null;
    const foldersList = overview.folders || [];
    const feedsList = overview.feeds || [];
    const curFolderId =
      selection.type === 'folder'
        ? selection.id
        : feedsList.find((f) => f.id === selectedArticle.feed_id)?.folder_id;
    const curIdx = foldersList.findIndex((fol) => fol.id === curFolderId);
    const ordered =
      curIdx >= 0
        ? [...foldersList.slice(curIdx + 1), ...foldersList.slice(0, curIdx)]
        : foldersList;
    return (
      ordered.find(
        (fol) =>
          fol.id !== curFolderId &&
          feedsList.some(
            (f) => f.folder_id === fol.id && (f.unread_count || 0) > 0
          )
      ) || null
    );
  })();

  const nextUnreadFeedFallback = (() => {
    if (nextUnreadArticle || nextUnreadFolder || !selectedArticle) return null;
    const feedsList = overview.feeds || [];
    return (
      feedsList.find(
        (f) => f.id !== selectedArticle.feed_id && (f.unread_count || 0) > 0
      ) || null
    );
  })();

  const hasNextUnread = Boolean(
    nextUnreadArticle || nextUnreadFolder || nextUnreadFeedFallback
  );

  const handleNextUnread = async () => {
    if (nextUnreadArticle) {
      await handleSelectArticle(nextUnreadArticle);
      return;
    }
    if (nextUnreadFolder) {
      setUnreadOnly(true);
      setSelection({
        type: 'folder',
        id: nextUnreadFolder.id,
        label: nextUnreadFolder.name,
      });
      const res = await api.getArticles({
        folderId: nextUnreadFolder.id,
        unreadOnly: 'true',
        sort,
      });
      if (res.articles?.length > 0) {
        setArticles(res.articles);
        await handleSelectArticle(res.articles[0]);
      }
      return;
    }
    if (nextUnreadFeedFallback) {
      setUnreadOnly(true);
      setSelection({
        type: 'feed',
        id: nextUnreadFeedFallback.id,
        label: nextUnreadFeedFallback.title,
      });
      const res = await api.getArticles({
        feedId: nextUnreadFeedFallback.id,
        unreadOnly: 'true',
        sort,
      });
      if (res.articles?.length > 0) {
        setArticles(res.articles);
        await handleSelectArticle(res.articles[0]);
      }
    }
  };

  const handleLogout = async () => {
    await api.logout();
    setActiveModal(null);
    setSelectedArticle(null);
    const nextMode =
      overview.settings?.registration_mode ||
      (overview.settings?.allow_public_registration === 'false' ? 'approval' : 'open');
    setAuthState((prev) => ({
      ...prev,
      user: null,
      hasUsers: true,
      registrationOpen: nextMode === 'open',
      registrationMode: nextMode,
    }));
  };

  if (authState.loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!authState.user) {
    return (
      <AuthPage
        hasUsers={authState.hasUsers}
        googleEnabled={authState.googleEnabled}
        registrationOpen={authState.registrationOpen}
        registrationMode={authState.registrationMode}
        onAuthenticated={(user) =>
          setAuthState((prev) => ({ ...prev, user, hasUsers: true }))
        }
      />
    );
  }

  return (
    <div className="rissly-shell h-screen w-screen flex overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar
        open={sidebarOpen}
        width={sidebarWidth}
        onClose={() => setSidebarOpen(false)}
        overview={overview}
        hideEmpty={hideEmpty}
        unreadOnly={unreadOnly}
        sidebarItems={sidebarItems}
        selection={selection}
        onSelect={(sel) => {
          setSelection(sel);
          setSelectedArticle(null);
          if (window.innerWidth < 1024) setSidebarOpen(false);
        }}
        onOpenAddFeed={() => setActiveModal('addFeed')}
        onOpenDiscover={() => setActiveModal('discover')}
        onOpenManageSubscriptions={() => setActiveModal('manageSubscriptions')}
        onRefreshFeed={handleRefreshFeed}
        onRefreshFolder={handleRefreshFolder}
        onOpenSettings={() => setActiveModal('settings')}
        onOpenUsersSettings={() => setActiveModal('settings-users')}
        onLogout={handleLogout}
      />

      {sidebarOpen && (
        <div
          onMouseDown={startSidebarResize}
          role="separator"
          aria-orientation="vertical"
          className={`rissly-divider hidden lg:flex w-1.5 shrink-0 cursor-col-resize items-center justify-center group transition-colors border-r border-slate-200/80 dark:border-slate-800 ${
            isResizingSidebar
              ? 'bg-orange-500/25'
              : 'bg-slate-50 dark:bg-slate-900 hover:bg-orange-500/15'
          }`}
        >
          <div
            className={`w-0.5 h-8 rounded-full transition-colors ${
              isResizingSidebar
                ? 'bg-orange-500'
                : 'bg-slate-300 dark:bg-slate-700 group-hover:bg-orange-500'
            }`}
          />
        </div>
      )}

      <div className="rissly-main flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar
          title={currentTitle}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((v) => !v)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchInputRef={searchInputRef}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          unreadOnly={unreadOnly}
          onSetUnreadOnly={setUnreadOnly}
          sort={sort}
          onToggleSort={() =>
            setSort((s) => (s === 'newest' ? 'oldest' : 'newest'))
          }
          refreshing={refreshing}
          refreshProgress={refreshProgress}
          onRefreshAll={handleRefreshAll}
          onMarkAllRead={handleMarkAllRead}
          showReadingPane={showReadingPane}
          onToggleReadingPane={() => {
            const next = !showReadingPane;
            setShowReadingPane(next);
            api.updateSettings({ show_reading_pane: String(next) }).catch(() => {});
          }}
          theme={theme}
          onToggleTheme={() =>
            setTheme((th) => (th === 'dark' ? 'light' : 'dark'))
          }
        />

        {isOffline && (
          <div className="px-4 py-1.5 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200/80 dark:border-amber-900/60 flex items-center justify-between gap-2 text-xs text-amber-800 dark:text-amber-200">
            <span>{t('app.offlineMode')}</span>
          </div>
        )}

        {/* Main Split Workspace */}
        <div
          ref={splitContainerRef}
          className="rissly-workspace flex-1 flex min-h-0 overflow-hidden relative"
        >
          {/* Article Stream */}
          <div
            style={
              showReadingPane
                ? { '--rissly-list-w': `${listWidth}px` }
                : undefined
            }
            className={`rissly-stream overflow-y-auto bg-white dark:bg-slate-900/60 ${
              showReadingPane
                ? selectedArticle
                  ? 'hidden lg:block lg:w-[var(--rissly-list-w)] shrink-0'
                  : 'flex-1 lg:flex-none lg:w-[var(--rissly-list-w)] shrink-0'
                : selectedArticle
                  ? 'hidden'
                  : 'flex-1'
            }`}
          >
            <ArticleList
              articles={visibleArticles}
              loading={loadingArticles}
              viewMode={viewMode}
              selectedId={selectedArticle?.id}
              onSelectArticle={handleSelectArticle}
              onToggleRead={handleToggleRead}
              onToggleStar={handleToggleStar}
              onToggleReadLater={handleToggleReadLater}
              onMarkAllRead={handleMarkAllRead}
            />
          </div>

          {/* Draggable Split-Pane Divider */}
          {showReadingPane && (
            <div
              onMouseDown={startResize}
              role="separator"
              aria-orientation="vertical"
              className={`rissly-divider hidden lg:flex w-1.5 shrink-0 cursor-col-resize items-center justify-center group transition-colors border-x border-slate-200/80 dark:border-slate-800 ${
                isResizing
                  ? 'bg-orange-500/25'
                  : 'bg-slate-50 dark:bg-slate-900 hover:bg-orange-500/15'
              }`}
            >
              <div
                className={`w-0.5 h-8 rounded-full transition-colors ${
                  isResizing
                    ? 'bg-orange-500'
                    : 'bg-slate-300 dark:bg-slate-700 group-hover:bg-orange-500'
                }`}
              />
            </div>
          )}

          {/* Reading Pane (Right Column when enabled, or seamless full-pane reader when selected) */}
          {(showReadingPane || selectedArticle) && (
            <div
              className={`flex-1 flex min-w-0 overflow-hidden ${
                selectedArticle ? 'flex' : 'hidden lg:flex'
              }`}
            >
              <ArticleReader
                article={selectedArticle}
                allTags={overview.tags}
                showBackButton={!showReadingPane}
                hasNextUnread={hasNextUnread}
                onNextUnread={handleNextUnread}
                fontStyle={readerFont}
                readerTheme={readerTheme}
                fontSize={readerFontSize}
                shareOptions={shareOptions}
                onClose={handleCloseReader}
                onToggleRead={handleToggleRead}
                onToggleStar={handleToggleStar}
                onToggleReadLater={handleToggleReadLater}
                onFetchFull={handleFetchFull}
                fetchingFull={fetchingFull}
                onAddTag={handleAddTag}
                onRemoveTag={handleRemoveTag}
                onPlayEpisode={(ep) => {
                  if (playingEpisode?.id === ep.id) {
                    setIsEpisodePlaying((p) => !p);
                  } else {
                    setPlayingEpisode(ep);
                    setIsEpisodePlaying(true);
                  }
                }}
                playingEpisodeId={playingEpisode?.id}
                isEpisodePlaying={isEpisodePlaying}
              />
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {activeModal === 'addFeed' && (
        <AddFeedModal
          folders={overview.folders}
          onClose={() => setActiveModal(null)}
          onSubscribed={() => {
            loadOverview();
            loadArticles();
          }}
        />
      )}

      {activeModal === 'manageSubscriptions' && (
        <SubscriptionManagerModal
          folders={overview.folders}
          feeds={overview.feeds}
          onClose={() => setActiveModal(null)}
          onChanged={() => {
            loadOverview();
            loadArticles();
          }}
        />
      )}

      {(activeModal === 'settings' ||
        activeModal === 'settings-shortcuts' ||
        activeModal === 'settings-users') && (
        <SettingsModal
          initialTab={
            activeModal === 'settings-shortcuts'
              ? 'shortcuts'
              : activeModal === 'settings-users'
                ? 'users'
                : 'general'
          }
          settings={overview.settings}
          folders={overview.folders}
          feeds={overview.feeds}
          tags={overview.tags}
          sidebarItems={sidebarItems}
          shareOptions={shareOptions}
          currentUser={authState.user}
          adminStats={overview.adminStats}
          onLogout={handleLogout}
          onProfileUpdated={(user) =>
            setAuthState((prev) => ({ ...prev, user }))
          }
          onOverviewChanged={() => {
            loadOverview();
            loadArticles();
          }}
          theme={theme}
          uiStyle={uiStyle}
          onPreviewUiStyle={(st) => setUiStyle(st)}
          accentColor={accentColor}
          viewMode={viewMode}
          readerFont={readerFont}
          readerTheme={readerTheme}
          readerFontSize={readerFontSize}
          hideEmpty={hideEmpty}
          showReadingPane={showReadingPane}
          autoNextFeed={autoNextFeed}
          autoNextFolder={autoNextFolder}
          onClose={() => setActiveModal(null)}
          onSave={async (next) => {
            if (next.theme !== undefined) setTheme(next.theme);
            if (next.ui_style !== undefined) setUiStyle(next.ui_style || 'classic');
            if (next.accent_color !== undefined) setAccentColor(next.accent_color);
            if (next.view_mode !== undefined) setViewMode(next.view_mode);
            if (next.reader_font !== undefined) setReaderFont(next.reader_font);
            if (next.reader_theme !== undefined) setReaderTheme(next.reader_theme);
            if (next.reader_font_size !== undefined) {
              setReaderFontSize(Number(next.reader_font_size) || 16);
            }
            if (next.hide_empty !== undefined) setHideEmpty(next.hide_empty === 'true');
            if (next.show_reading_pane !== undefined) {
              setShowReadingPane(next.show_reading_pane === 'true');
            }
            if (next.auto_next_feed !== undefined) {
              setAutoNextFeed(next.auto_next_feed === 'true');
            }
            if (next.auto_next_folder !== undefined) {
              setAutoNextFolder(next.auto_next_folder === 'true');
            }
            if (next.sidebar_items !== undefined) {
              try {
                setSidebarItems(JSON.parse(next.sidebar_items));
              } catch {
                // ignore
              }
            }
            if (next.share_options !== undefined) {
              try {
                setShareOptions(JSON.parse(next.share_options));
              } catch {
                // ignore
              }
            }
            await api.updateSettings(next);
            loadOverview();
          }}
        />
      )}

      <DiscoverModal
        open={activeModal === 'discover'}
        onClose={() => setActiveModal(null)}
        folders={overview.folders || []}
        onSubscribed={() => {
          loadOverview();
          loadArticles();
        }}
      />

      <PodcastPlayer
        episode={playingEpisode}
        isPlaying={isEpisodePlaying}
        onPlayingChange={setIsEpisodePlaying}
        onSelectEpisode={(ep) => setSelectedArticle(ep)}
        onClose={() => {
          setIsEpisodePlaying(false);
          setPlayingEpisode(null);
        }}
      />
    </div>
  );
}
