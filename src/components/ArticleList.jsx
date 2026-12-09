import React from 'react';
import {
  Star,
  Bookmark,
  CheckCircle2,
  Circle,
  ExternalLink,
  Clock,
  Inbox,
  CheckCheck,
  Headphones,
  Video,
} from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';

export default function ArticleList({
  articles,
  loading,
  viewMode,
  selectedId,
  onSelectArticle,
  onToggleRead,
  onToggleStar,
  onToggleReadLater,
  onMarkAllRead,
}) {
  const { t, formatRelativeDate } = useI18n();

  if (loading && articles.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 text-slate-400">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm">{t('articles.loading')}</p>
        </div>
      </div>
    );
  }

  if (articles.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 text-center">
        <div className="max-w-xs space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
            <Inbox className="w-6 h-6" />
          </div>
          <h3 className="font-semibold text-slate-800 dark:text-slate-200">
            {t('articles.emptyTitle')}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('articles.emptySubtitle')}
          </p>
        </div>
      </div>
    );
  }

  const ActionButtons = ({ article, compact = false }) => (
    <div
      className="flex items-center gap-0.5 shrink-0"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={() => onToggleStar(article)}
        title={article.is_starred ? t('articles.unstar') : t('articles.star')}
        className={`p-1 rounded-md transition cursor-pointer ${
          article.is_starred
            ? 'text-amber-500'
            : 'text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800'
        }`}
      >
        <Star
          className="w-3.5 h-3.5"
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
        className={`p-1 rounded-md transition cursor-pointer ${
          article.is_read_later
            ? 'text-indigo-500'
            : 'text-slate-400 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800'
        }`}
      >
        <Bookmark
          className="w-3.5 h-3.5"
          fill={article.is_read_later ? 'currentColor' : 'none'}
        />
      </button>
      <button
        type="button"
        onClick={() => onToggleRead(article)}
        title={article.is_read ? t('articles.markUnread') : t('articles.markRead')}
        className="p-1 rounded-md text-slate-400 hover:text-orange-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
      >
        {article.is_read ? (
          <CheckCircle2 className="w-3.5 h-3.5" />
        ) : (
          <Circle className="w-3.5 h-3.5 text-orange-500 fill-orange-500/20" />
        )}
      </button>
      {!compact && article.url && (
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          title={t('articles.openOriginal')}
          className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      )}
    </div>
  );

  const renderList = () => {
  // Cards View
  if (viewMode === 'cards') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 p-4">
        {articles.map((article) => {
          const active = selectedId === article.id;
          return (
            <article
              key={article.id}
              onClick={() => onSelectArticle(article)}
              className={`group flex flex-col rounded-2xl border overflow-hidden cursor-pointer transition-all ${
                active
                  ? 'border-orange-500 ring-2 ring-orange-500/20 bg-white dark:bg-slate-900'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-md'
              } ${article.is_read ? 'opacity-75' : ''}`}
            >
              {article.image_url && (
                <div className="h-40 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img
                    src={article.image_url}
                    alt=""
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    onError={(e) => {
                      e.currentTarget.parentElement.style.display = 'none';
                    }}
                  />
                </div>
              )}
              <div className="p-4 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                  <span className="truncate font-medium text-orange-600 dark:text-orange-400">
                    {article.feed_title}
                  </span>
                  <span className="shrink-0">{formatRelativeDate(article.published_at)}</span>
                </div>
                <h3
                  className={`text-sm leading-snug mb-2 line-clamp-2 ${
                    article.is_read
                      ? 'font-medium text-slate-600 dark:text-slate-400'
                      : 'font-semibold text-slate-900 dark:text-white'
                  }`}
                >
                  {article.title}
                </h3>
                {article.summary && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 mb-3 flex-1">
                    {article.summary}
                  </p>
                )}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80 mt-auto">
                  <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {article.reading_time} {t('articles.minRead')}
                    </span>
                    {article.enclosure_url && (
                      <span
                        title={
                          article.enclosure_type?.startsWith('video/')
                            ? t('articles.videoEpisode')
                            : t('articles.podcastEpisode')
                        }
                        className="inline-flex items-center text-orange-500"
                      >
                        {article.enclosure_type?.startsWith('video/') ? (
                          <Video className="w-3.5 h-3.5" />
                        ) : (
                          <Headphones className="w-3.5 h-3.5" />
                        )}
                      </span>
                    )}
                  </span>
                  <ActionButtons article={article} />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    );
  }

  // Expanded View (Google Reader classic inline)
  if (viewMode === 'expanded') {
    return (
      <div className="max-w-3xl mx-auto p-4 space-y-4">
        {articles.map((article) => (
          <article
            key={article.id}
            onClick={() => onSelectArticle(article)}
            className={`rounded-2xl border p-5 cursor-pointer transition ${
              selectedId === article.id
                ? 'border-orange-500 bg-white dark:bg-slate-900 shadow-sm'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-semibold text-orange-600 dark:text-orange-400 truncate">
                  {article.feed_title}
                </span>
                <span>•</span>
                <span>{formatRelativeDate(article.published_at)}</span>
              </div>
              <ActionButtons article={article} />
            </div>
            <h2
              className={`text-lg mb-3 ${
                article.is_read
                  ? 'font-medium text-slate-600 dark:text-slate-400'
                  : 'font-bold text-slate-900 dark:text-white'
              }`}
            >
              {article.title}
            </h2>
            <div
              className="rissly-prose text-sm text-slate-700 dark:text-slate-300"
              dangerouslySetInnerHTML={{
                __html: article.full_content || article.content || `<p>${article.summary}</p>`,
              }}
            />
          </article>
        ))}
      </div>
    );
  }

  // Compact List View
  if (viewMode === 'list') {
    return (
      <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
        {articles.map((article) => {
          const active = selectedId === article.id;
          return (
            <div
              key={article.id}
              onClick={() => onSelectArticle(article)}
              className={`group flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-colors ${
                active
                  ? 'bg-orange-500/10'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  article.is_read ? 'bg-transparent' : 'bg-orange-500'
                }`}
              />
              <span className="w-28 sm:w-36 shrink-0 truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                {article.feed_title}
              </span>
              <span
                className={`flex-1 truncate text-sm ${
                  article.is_read
                    ? 'text-slate-500 dark:text-slate-400 font-normal'
                    : 'text-slate-900 dark:text-slate-100 font-semibold'
                }`}
              >
                {article.title}
              </span>
              <div className="hidden sm:block">
                <ActionButtons article={article} compact />
              </div>
              <span className="text-xs text-slate-400 shrink-0 tabular-nums w-16 text-right">
                {formatRelativeDate(article.published_at)}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  // Default: Magazine View
  return (
    <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
      {articles.map((article) => {
        const active = selectedId === article.id;
        return (
          <article
            key={article.id}
            onClick={() => onSelectArticle(article)}
            className={`group flex gap-3.5 px-4 py-3.5 cursor-pointer transition-colors ${
              active
                ? 'bg-orange-500/10 border-l-2 border-l-orange-500'
                : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
            }`}
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                {!article.is_read && (
                  <span className="w-2 h-2 rounded-full bg-orange-500 shrink-0" />
                )}
                <span className="font-medium text-orange-600 dark:text-orange-400 truncate">
                  {article.feed_title}
                </span>
                <span>•</span>
                <span className="shrink-0">{formatRelativeDate(article.published_at)}</span>
                <span className="hidden sm:inline">•</span>
                <span className="hidden sm:inline shrink-0">
                  {article.reading_time} {t('articles.minRead')}
                </span>
                {article.enclosure_url && (
                  <span
                    title={
                      article.enclosure_type?.startsWith('video/')
                        ? t('articles.videoEpisode')
                        : t('articles.podcastEpisode')
                    }
                    className="inline-flex items-center text-orange-500 shrink-0"
                  >
                    {article.enclosure_type?.startsWith('video/') ? (
                      <Video className="w-3.5 h-3.5" />
                    ) : (
                      <Headphones className="w-3.5 h-3.5" />
                    )}
                  </span>
                )}
              </div>

              <h3
                className={`text-sm sm:text-[15px] leading-snug mb-1 line-clamp-2 ${
                  article.is_read
                    ? 'font-medium text-slate-600 dark:text-slate-400'
                    : 'font-semibold text-slate-900 dark:text-white'
                }`}
              >
                {article.title}
              </h3>

              {article.summary && (
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-2">
                  {article.summary}
                </p>
              )}

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {article.tags?.map((tag) => (
                    <span
                      key={tag.id}
                      className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                      style={{ borderLeft: `3px solid ${tag.color}` }}
                    >
                      {tag.name}
                    </span>
                  ))}
                </div>
                <ActionButtons article={article} />
              </div>
            </div>

            {article.image_url && (
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 self-center">
                <img
                  src={article.image_url}
                  alt=""
                  loading="lazy"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.parentElement.style.display = 'none';
                  }}
                />
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
  };

  const hasUnread = articles.some((a) => !a.is_read);

  return (
    <>
      {renderList()}
      {hasUnread && onMarkAllRead && (
        <div className="p-4 flex justify-center border-t border-slate-100 dark:border-slate-800/80">
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:bg-orange-500 hover:text-white hover:border-orange-500 text-xs font-medium text-slate-700 dark:text-slate-200 transition cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" />
            <span>{t('topbar.markAllRead')}</span>
          </button>
        </div>
      )}
    </>
  );
}
