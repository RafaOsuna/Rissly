import React, { useState } from 'react';
import {
  Star,
  Bookmark,
  CheckCircle2,
  Circle,
  ExternalLink,
  FileText,
  Share2,
  Tag,
  X,
  Plus,
  Clock,
  BookOpen,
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

export default function ArticleReader({
  article,
  allTags,
  fontStyle = 'sans',
  readerTheme = 'default',
  fontSize = 16,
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
  const [copied, setCopied] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [showTagMenu, setShowTagMenu] = useState(false);

  if (!article) {
    return (
      <div className="hidden lg:flex flex-1 items-center justify-center p-8 text-center bg-slate-50/50 dark:bg-slate-950/40">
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

  const handleCopy = () => {
    if (!article.url) return;
    navigator.clipboard?.writeText(article.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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
      className={`flex-1 flex flex-col h-full overflow-hidden ${
        READER_THEMES[readerTheme] || READER_THEMES.default
      }`}
    >
      {/* Reader Toolbar */}
      <div className="h-12 px-4 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 shrink-0 gap-2">
        <div className="flex items-center gap-1">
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
            <>
              <button
                type="button"
                onClick={handleCopy}
                title={t('articles.copyLink')}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
              </button>
              {copied && (
                <span className="text-[11px] text-emerald-600 font-medium">
                  {t('articles.linkCopied')}
                </span>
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
            </>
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
      <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-6">
        <div
          className="max-w-2xl mx-auto"
          style={{ fontFamily: READER_FONTS[fontStyle] || READER_FONTS.sans }}
        >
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
