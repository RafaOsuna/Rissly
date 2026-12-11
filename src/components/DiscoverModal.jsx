import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Search,
  Compass,
  Plus,
  Check,
  Loader2,
  Rss,
  Cpu,
  Code2,
  Atom,
  Newspaper,
  Mic,
  Gamepad2,
  Film,
  Music,
  Trophy,
  Palette,
  Utensils,
  TrendingUp,
  Globe,
  Sparkles,
  RefreshCw,
  Eye,
  ArrowLeft,
  ExternalLink,
} from 'lucide-react';
import { api } from '../api/client.js';
import { useI18n } from '../i18n/index.jsx';

const TOPIC_ICONS = {
  cpu: Cpu,
  code: Code2,
  atom: Atom,
  newspaper: Newspaper,
  mic: Mic,
  gamepad: Gamepad2,
  film: Film,
  music: Music,
  trophy: Trophy,
  palette: Palette,
  utensils: Utensils,
  trending: TrendingUp,
};

const LANG_OPTIONS = [
  { value: 'all', labelKey: 'discover.allLanguages' },
  { value: 'es', label: 'Español' },
  { value: 'en', label: 'English' },
  { value: 'de', label: 'Deutsch' },
  { value: 'it', label: 'Italiano' },
  { value: 'zh', label: '中文' },
];

export default function DiscoverModal({ open, onClose, folders = [], onSubscribed }) {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [filterLang, setFilterLang] = useState('all');
  const [targetFolderId, setTargetFolderId] = useState('');
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [topics, setTopics] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [subscribingUrl, setSubscribingUrl] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [previewSource, setPreviewSource] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setErrorMsg('');
      setPreviewSource(null);
      setPreviewData(null);
      setPreviewError('');
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  const openPreview = async (item) => {
    setPreviewSource(item);
    setPreviewData(null);
    setPreviewError('');
    setPreviewLoading(true);
    try {
      const data = await api.discoverPreview(item.feedUrl);
      setPreviewData(data);
    } catch (err) {
      setPreviewError(err.message || t('discover.previewError'));
    } finally {
      setPreviewLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const data = await api.discover({
          q: query.trim(),
          topic: selectedTopic,
          lang: filterLang,
        });
        if (!cancelled) {
          setTopics(data.topics || []);
          setResults(data.results || []);
        }
      } catch (err) {
        if (!cancelled) setErrorMsg(err.message || t('discover.error'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, query.trim() ? 260 : 0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open, query, selectedTopic, filterLang, shuffleSeed, t]);

  if (!open) return null;

  const handleSubscribe = async (item) => {
    if (item.subscribed || subscribingUrl) return;
    setSubscribingUrl(item.feedUrl);
    setErrorMsg('');
    try {
      await api.addFeed({
        url: item.feedUrl,
        folderId: targetFolderId ? Number(targetFolderId) : null,
      });
      setResults((prev) =>
        prev.map((r) => (r.feedUrl === item.feedUrl ? { ...r, subscribed: true } : r))
      );
      setPreviewSource((prev) =>
        prev && prev.feedUrl === item.feedUrl ? { ...prev, subscribed: true } : prev
      );
      if (onSubscribed) onSubscribed();
    } catch (err) {
      setErrorMsg(err.message || t('discover.subscribeError'));
    } finally {
      setSubscribingUrl(null);
    }
  };

  const featuredTopics = topics.filter((tp) => tp.featured);
  const moreTopics = topics.filter((tp) => !tp.featured);

  const getTopicLabel = (topicId) => t(`discover.topic.${topicId}`) || topicId;

  const formatDomain = (url) => {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return url;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-500/15 text-orange-500 flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">
                {t('discover.title')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('discover.subtitle')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {folders.length > 0 && (
              <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>{t('discover.addToFolder')}:</span>
                <select
                  value={targetFolderId}
                  onChange={(e) => setTargetFolderId(e.target.value)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                >
                  <option value="">{t('feeds.noFolder')}</option>
                  {folders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {previewSource ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setPreviewSource(null)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>{t('discover.backToResults')}</span>
                  </button>
                  <div className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 flex items-center justify-center overflow-hidden shrink-0">
                    {previewSource.faviconUrl ? (
                      <img src={previewSource.faviconUrl} alt="" className="w-5 h-5 object-contain" />
                    ) : (
                      <Rss className="w-4 h-4 text-orange-500" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                      {previewData?.title || previewSource.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {formatDomain(previewSource.siteUrl || previewSource.feedUrl)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={previewSource.subscribed || subscribingUrl === previewSource.feedUrl}
                  onClick={() => handleSubscribe(previewSource)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition shrink-0 ${
                    previewSource.subscribed
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 cursor-default'
                      : 'bg-orange-500 hover:bg-orange-600 text-white shadow-sm shadow-orange-500/20 cursor-pointer'
                  }`}
                >
                  {subscribingUrl === previewSource.feedUrl ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : previewSource.subscribed ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Plus className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {previewSource.subscribed ? t('discover.subscribed') : t('discover.subscribe')}
                  </span>
                </button>
              </div>

              {previewLoading ? (
                <div className="py-12 flex flex-col items-center justify-center gap-2 text-sm text-slate-400">
                  <Loader2 className="w-6 h-6 animate-spin text-orange-500" />
                  <span>{t('common.loading')}</span>
                </div>
              ) : previewError ? (
                <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-4 text-sm text-rose-700 dark:text-rose-300">
                  {previewError}
                </div>
              ) : !previewData?.items?.length ? (
                <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  {t('discover.previewEmpty')}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {t('discover.previewLatest')}
                  </div>
                  {previewData.items.map((art, idx) => (
                    <a
                      key={art.link || idx}
                      href={art.link || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-orange-500/50 hover:bg-white dark:hover:bg-slate-800/80 p-4 transition"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                          {art.title}
                        </h4>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      </div>
                      {art.publishedAt && (
                        <div className="text-[11px] text-slate-400 mt-1">
                          {new Date(art.publishedAt).toLocaleDateString()}
                        </div>
                      )}
                      {art.summary && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                          {art.summary}
                        </p>
                      )}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <>
          {/* Unified Search Bar + Language Filter */}
          <div className="flex flex-col sm:flex-row items-stretch rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/60 focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-500/20 transition overflow-hidden">
            <div className="flex items-center gap-2.5 flex-1 px-3.5 py-2.5">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('discover.searchPlaceholder')}
                className="w-full bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="flex items-center border-t sm:border-t-0 sm:border-l border-slate-200 dark:border-slate-800 px-3 py-2 bg-slate-50/70 dark:bg-slate-900/60">
              <Globe className="w-3.5 h-3.5 text-slate-400 mr-2 shrink-0" />
              <select
                value={filterLang}
                onChange={(e) => setFilterLang(e.target.value)}
                className="bg-transparent text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
              >
                {LANG_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-white dark:bg-slate-900">
                    {opt.labelKey ? t(opt.labelKey) : opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          {/* Featured Topics (Explore topics) */}
          {featuredTopics.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {t('discover.exploreTopics')}
                </h3>
                {selectedTopic !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSelectedTopic('all')}
                    className="text-xs font-medium text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
                  >
                    {t('discover.allTopics')}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {featuredTopics.map((tp) => {
                  const Icon = TOPIC_ICONS[tp.icon] || Compass;
                  const active = selectedTopic === tp.id;
                  return (
                    <button
                      key={tp.id}
                      type="button"
                      onClick={() => setSelectedTopic(active ? 'all' : tp.id)}
                      className={`group relative h-28 rounded-xl p-3.5 text-left flex flex-col justify-between overflow-hidden bg-gradient-to-br ${
                        tp.gradient
                      } transition-all cursor-pointer ${
                        active
                          ? 'ring-2 ring-orange-500 ring-offset-2 ring-offset-white dark:ring-offset-slate-900 scale-[0.99]'
                          : 'hover:scale-[1.02] hover:shadow-lg'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-lg bg-white/15 backdrop-blur-sm flex items-center justify-center text-white">
                          <Icon className="w-4 h-4" />
                        </div>
                        {active && (
                          <span className="w-2 h-2 rounded-full bg-orange-400 shadow-sm" />
                        )}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-white leading-tight">
                          {getTopicLabel(tp.id)}
                        </div>
                        <div className="text-[11px] text-white/75 mt-0.5 tabular-nums">
                          {tp.exact ? tp.count : `${tp.count}+`} {t('discover.feedsCount')}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sources Results Grid */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {selectedTopic === 'all' && !query
                    ? t('discover.popularSources')
                    : selectedTopic !== 'all'
                      ? getTopicLabel(selectedTopic)
                      : t('discover.searchResults')}
                </h3>
                {filterLang !== 'all' && (
                  <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {filterLang}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {loading ? (
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    {t('common.loading')}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShuffleSeed((s) => s + 1)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>{t('discover.shuffle')}</span>
                  </button>
                )}
              </div>
            </div>

            {results.length === 0 && !loading ? (
              <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 py-10 px-4 text-center text-sm text-slate-500 dark:text-slate-400">
                {t('discover.noResults')}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {results.map((item) => {
                  const isBusy = subscribingUrl === item.feedUrl;
                  return (
                    <div
                      key={item.id || item.feedUrl}
                      onClick={() => openPreview(item)}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-3.5 hover:border-orange-500/40 dark:hover:border-orange-500/40 transition cursor-pointer"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="w-8 h-8 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 flex items-center justify-center overflow-hidden shrink-0">
                            {item.faviconUrl ? (
                              <img
                                src={item.faviconUrl}
                                alt=""
                                className="w-5 h-5 object-contain"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                }}
                              />
                            ) : (
                              <Rss className="w-4 h-4 text-orange-500" />
                            )}
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openPreview(item);
                              }}
                              title={t('discover.preview')}
                              className="w-7 h-7 rounded-lg flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={item.subscribed || isBusy}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSubscribe(item);
                              }}
                              title={
                              item.subscribed
                                ? t('discover.subscribed')
                                : t('discover.subscribe')
                            }
                            className={`w-7 h-7 rounded-lg flex items-center justify-center transition shrink-0 ${
                              item.subscribed
                                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 cursor-default'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-orange-500 hover:text-white cursor-pointer'
                            }`}
                          >
                            {isBusy ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : item.subscribed ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <Plus className="w-4 h-4" />
                            )}
                          </button>
                          </div>
                        </div>

                        <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 line-clamp-1">
                          {item.title}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 text-[11px] text-slate-400">
                        <span className="truncate">{formatDomain(item.siteUrl || item.feedUrl)}</span>
                        <div className="flex items-center gap-1 shrink-0">
                          {item.velocity > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 tabular-nums">
                              {Math.round(item.velocity)}/{t('discover.perWeek')}
                            </span>
                          )}
                          {item.source === 'discovered' && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-orange-500/10 text-orange-600 dark:text-orange-400 font-medium">
                              <Sparkles className="w-2.5 h-2.5" />
                              RSS
                            </span>
                          )}
                          {item.language && (
                            <span className="uppercase font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                              {item.language}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* More Topics */}
          {moreTopics.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-3">
                {t('discover.moreTopics')}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
                {moreTopics.map((tp) => {
                  const Icon = TOPIC_ICONS[tp.icon] || Compass;
                  const active = selectedTopic === tp.id;
                  return (
                    <button
                      key={tp.id}
                      type="button"
                      onClick={() => setSelectedTopic(active ? 'all' : tp.id)}
                      className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-3 text-center transition cursor-pointer ${
                        active
                          ? 'border-orange-500 bg-orange-500/10 text-orange-600 dark:text-orange-400'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="w-5 h-5 text-orange-500" />
                      <span className="text-xs font-medium leading-tight">
                        {getTopicLabel(tp.id)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
