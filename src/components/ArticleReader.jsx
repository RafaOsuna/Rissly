import React, { useState } from 'react';
import {
  Star,
  Bookmark,
  CheckCircle2,
  Circle,
  ExternalLink,
  FileText,
  Share2,
  Copy,
  Mail,
  MessageCircle,
  Send,
  Globe,
  Tag,
  X,
  Plus,
  Clock,
  BookOpen,
  Check,
  ArrowLeft,
} from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';

export const READER_FONTS = {
  sans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  serif: "Georgia, 'Times New Roman', Times, serif",
  humanist: "'Segoe UI', Verdana, 'Trebuchet MS', sans-serif",
  editorial: "'Palatino Linotype', 'Book Antiqua', Palatino, Cambria, serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
};

export const READER_THEMES = {
  default: 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100',
  sepia: 'bg-[#f8f1e3] text-[#3b2f20]',
  paper: 'bg-[#fcfbf7] text-slate-800',
  contrast: 'bg-white text-black',
  night: 'bg-slate-950 text-slate-200',
};

export const DEFAULT_SHARE_OPTIONS = [
  'copy_url',
  'copy_full',
  'native',
  'email',
  'whatsapp',
  'telegram',
  'x',
  'linkedin',
  'reddit',
  'bluesky',
];

export default function ArticleReader({
  article,
  allTags,
  uiStyle = 'classic',
  showBackButton = false,
  fontStyle = 'sans',
  readerTheme = 'default',
  fontSize = 16,
  shareOptions = DEFAULT_SHARE_OPTIONS,
  onCycleFontStyle,
  onCycleReaderTheme,
  onClose,
  onToggleRead,
  onToggleStar,
  onToggleReadLater,
  onFetchFull,
  fetchingFull,
  onAddTag,
  onRemoveTag,
}) {
  const { t, dateLocale } = useI18n();
  const [copiedType, setCopiedType] = useState('');
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [showTagMenu, setShowTagMenu] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  if (!article) {
    return (
      <div className="rissly-reader hidden lg:flex flex-1 items-center justify-center p-8 text-center bg-slate-50/50 dark:bg-slate-950/40">
        <div className="max-w-sm space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-orange-500/10 text-orange-500 flex items-center justify-center mx-auto">
            <BookOpen className="w-7 h-7" />
          </div>
          <h3 className="font-semibold text-slate-800 dark:text-slate-200">
            {t('articles.noArticleSelected')}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('articles.noArticleSelectedHint')}
          </p>
        </div>
      </div>
    );
  }

  const handleCopy = (type) => {
    if (!article.url) return;
    const text =
      type === 'full' ? `${article.title}\n${article.url}` : article.url;
    navigator.clipboard?.writeText(text);
    setCopiedType(type);
    setTimeout(() => {
      setCopiedType('');
      setShowShareMenu(false);
    }, 1200);
  };

  const handleNativeShare = async () => {
    if (!navigator.share || !article.url) return;
    try {
      await navigator.share({
        title: article.title,
        url: article.url,
      });
      setShowShareMenu(false);
    } catch {
      // user cancelled
    }
  };

  const encodedUrl = encodeURIComponent(article.url || '');
  const encodedTitle = encodeURIComponent(article.title || '');
  const encodedBoth = encodeURIComponent(`${article.title || ''} ${article.url || ''}`.trim());

  const shareTargets = [
    {
      id: 'email',
      label: t('articles.shareEmail'),
      icon: Mail,
      href: `mailto:?subject=${encodedTitle}&body=${encodedUrl}`,
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      icon: MessageCircle,
      href: `https://wa.me/?text=${encodedBoth}`,
    },
    {
      id: 'telegram',
      label: 'Telegram',
      icon: Send,
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`,
    },
    {
      id: 'x',
      label: 'X / Twitter',
      icon: Globe,
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      icon: Globe,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    },
    {
      id: 'reddit',
      label: 'Reddit',
      icon: Globe,
      href: `https://www.reddit.com/submit?url=${encodedUrl}&title=${encodedTitle}`,
    },
    {
      id: 'bluesky',
      label: 'Bluesky',
      icon: Globe,
      href: `https://bsky.app/intent/compose?text=${encodedBoth}`,
    },
  ];

  const handleAddTagSubmit = async (e) => {
    e.preventDefault();
    if (!tagInput.trim()) return;
    await onAddTag(article.id, { name: tagInput.trim() });
    setTagInput('');
    setShowTagMenu(false);
  };

  const formattedDate = new Date(article.published_at).toLocaleString(
    dateLocale,
    {
      dateStyle: 'medium',
      timeStyle: 'short',
    }
  );

  const htmlContent =
    article.full_content ||
    article.content ||
    (article.summary ? `<p>${article.summary}</p>` : '');

  return (
    <div
      className={`rissly-reader flex-1 flex flex-col h-full overflow-hidden relative ${
        READER_THEMES[readerTheme] || READER_THEMES.default
      }`}
    >
      {/* Reading progress bar */}
      {scrollProgress > 0 && (
        <div className="h-0.5 w-full bg-slate-200/50 dark:bg-slate-800/50 shrink-0">
          <div
            className="h-full bg-orange-500 transition-all duration-100"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      )}
      {/* Reader Toolbar */}
      <div className="h-12 px-4 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 shrink-0 gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onClose}
            className={`${
              showBackButton ? 'inline-flex' : 'inline-flex lg:hidden'
            } items-center gap-1.5 px-2.5 py-1 mr-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition cursor-pointer`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t('articles.back')}</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleRead(article)}
            title={article.is_read ? t('articles.markUnread') : t('articles.markRead')}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition cursor-pointer"
          >
            {article.is_read ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            ) : (
              <Circle className="w-4 h-4 text-orange-500" />
            )}
          </button>
          <button
            type="button"
            onClick={() => onToggleStar(article)}
            title={article.is_starred ? t('articles.unstar') : t('articles.star')}
            className={`p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer ${
              article.is_starred ? 'text-amber-500' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Star
              className="w-4 h-4"
              fill={article.is_starred ? 'currentColor' : 'none'}
            />
          </button>
          <button
            type="button"
            onClick={() => onToggleReadLater(article)}
            title={
              article.is_read_later
                ? t('articles.removeReadLater')
                : t('articles.readLater')
            }
            className={`p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer ${
              article.is_read_later
                ? 'text-indigo-500'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Bookmark
              className="w-4 h-4"
              fill={article.is_read_later ? 'currentColor' : 'none'}
            />
          </button>

          {/* Fetch Full Content */}
          {article.url && (
            <button
              type="button"
              onClick={() => onFetchFull(article)}
              disabled={fetchingFull}
              className={`ml-1 flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                article.full_content
                  ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                  : 'bg-slate-100 dark:bg-slate-800 hover:bg-orange-500/15 hover:text-orange-600 dark:hover:text-orange-400 text-slate-700 dark:text-slate-300'
              }`}
            >
              <FileText className={`w-3.5 h-3.5 ${fetchingFull ? 'animate-pulse' : ''}`} />
              <span className="hidden sm:inline">
                {fetchingFull
                  ? t('articles.fetchingFull')
                  : article.full_content
                    ? t('articles.fullLoaded')
                    : t('articles.fetchFull')}
              </span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1">
          {/* Font & Reading Theme quick cycle controls */}
          {onCycleFontStyle && (
            <button
              type="button"
              onClick={onCycleFontStyle}
              className="px-2 py-1 rounded-lg text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              {t(`articles.font_${fontStyle}`)}
            </button>
          )}
          {onCycleReaderTheme && (
            <button
              type="button"
              onClick={onCycleReaderTheme}
              className={`px-2 py-1 rounded-lg text-xs font-medium cursor-pointer transition ${
                readerTheme !== 'default'
                  ? 'bg-amber-200/70 text-amber-900'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {t(`articles.theme_${readerTheme}`)}
            </button>
          )}

          {article.url && (
            <div className="relative flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowShareMenu((v) => !v)}
                title={t('articles.shareTitle')}
                className={`p-1.5 rounded-lg transition cursor-pointer ${
                  showShareMenu
                    ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Share2 className="w-4 h-4" />
              </button>

              {showShareMenu && (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setShowShareMenu(false)}
                  />
                  <div className="absolute right-0 top-10 z-30 w-56 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-1.5 space-y-0.5 text-slate-700 dark:text-slate-200">
                    <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {t('articles.shareTitle')}
                    </div>

                    {shareOptions.includes('copy_url') && (
                      <button
                        type="button"
                        onClick={() => handleCopy('url')}
                        className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <Copy className="w-3.5 h-3.5 text-slate-400" />
                          {t('articles.copyLink')}
                        </span>
                        {copiedType === 'url' && (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        )}
                      </button>
                    )}

                    {shareOptions.includes('copy_full') && (
                      <button
                        type="button"
                        onClick={() => handleCopy('full')}
                        className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <Copy className="w-3.5 h-3.5 text-slate-400" />
                          {t('articles.copyTitleLink')}
                        </span>
                        {copiedType === 'full' && (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        )}
                      </button>
                    )}

                    {shareOptions.includes('native') &&
                      typeof navigator !== 'undefined' &&
                      navigator.share && (
                        <button
                          type="button"
                          onClick={handleNativeShare}
                          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Share2 className="w-3.5 h-3.5 text-orange-500" />
                          {t('articles.shareNative')}
                        </button>
                      )}

                    <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

                    {shareTargets
                      .filter((target) => shareOptions.includes(target.id))
                      .map((target) => {
                        const Icon = target.icon;
                        return (
                          <a
                            key={target.id}
                            href={target.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setShowShareMenu(false)}
                            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <Icon className="w-3.5 h-3.5 text-slate-400" />
                            {target.label}
                          </a>
                        );
                      })}
                  </div>
                </>
              )}

              <a
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                title={t('articles.openOriginal')}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            title={t('articles.closeReader')}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer ml-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Article Body */}
      <div
        onScroll={(e) => {
          const el = e.currentTarget;
          const max = el.scrollHeight - el.clientHeight;
          setScrollProgress(max > 0 ? Math.min(100, Math.round((el.scrollTop / max) * 100)) : 0);
        }}
        className="flex-1 overflow-y-auto px-5 sm:px-8 py-6"
      >
        <div
          className="max-w-2xl mx-auto"
          style={{ fontFamily: READER_FONTS[fontStyle] || READER_FONTS.sans }}
        >
          {/* Featured Cover Image (all themes, if not already embedded in article HTML) */}
          {article.image_url && !htmlContent.includes(article.image_url) && (
            <div className="mb-5 rounded-2xl overflow-hidden max-h-80 bg-slate-100 dark:bg-slate-800 shadow-sm">
              <img
                src={article.image_url}
                alt=""
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.parentElement.style.display = 'none';
                }}
              />
            </div>
          )}
          {/* Meta */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-3">
            <span className="font-semibold text-orange-600 dark:text-orange-400">
              {article.feed_title}
            </span>
            {article.author && (
              <>
                <span>•</span>
                <span>
                  {t('articles.by')} {article.author}
                </span>
              </>
            )}
            <span>•</span>
            <span>{formattedDate}</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {article.reading_time} {t('articles.minRead')}
            </span>
          </div>

          {/* Title */}
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight mb-4">
            {article.url ? (
              <a
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
              >
                {article.title}
              </a>
            ) : (
              article.title
            )}
          </h1>

          {/* Tags bar */}
          <div className="flex flex-wrap items-center gap-1.5 mb-6 relative">
            {article.tags?.map((tag) => (
              <span
                key={tag.id}
                className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                style={{ borderLeft: `3px solid ${tag.color}` }}
              >
                {tag.name}
                <button
                  type="button"
                  onClick={() => onRemoveTag(article.id, tag.id)}
                  className="hover:text-rose-500 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}

            <button
              type="button"
              onClick={() => setShowTagMenu((v) => !v)}
              className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border border-dashed border-slate-300 dark:border-slate-700 text-slate-500 hover:text-orange-500 hover:border-orange-500 transition cursor-pointer"
            >
              <Tag className="w-3 h-3" />
              <Plus className="w-3 h-3" />
            </button>

            {showTagMenu && (
              <div className="absolute top-8 left-0 z-20 w-60 p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl space-y-2">
                <form onSubmit={handleAddTagSubmit} className="flex gap-1">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    placeholder={t('articles.addTag')}
                    autoFocus
                    className="flex-1 min-w-0 text-xs px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                  <button
                    type="submit"
                    className="text-xs px-2 py-1 rounded-lg bg-orange-500 text-white cursor-pointer"
                  >
                    +
                  </button>
                </form>
                {allTags?.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {allTags.map((tg) => (
                      <button
                        key={tg.id}
                        type="button"
                        onClick={() => {
                          onAddTag(article.id, { tagId: tg.id });
                          setShowTagMenu(false);
                        }}
                        className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 hover:bg-orange-500/20 cursor-pointer"
                      >
                        {tg.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Content */}
          <div
            className="rissly-prose"
            style={{ fontSize: `${Number(fontSize) || 16}px` }}
            dangerouslySetInnerHTML={{ __html: htmlContent }}
          />
        </div>
      </div>
    </div>
  );
}
