import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  X,
  Headphones,
} from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';

function formatDuration(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const s = Math.floor(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(rem)}` : `${m}:${pad(rem)}`;
}

const SPEEDS = [1, 1.25, 1.5, 2];

export default function PodcastPlayer({
  episode,
  isPlaying,
  onPlayingChange,
  onSelectEpisode,
  onClose,
}) {
  const { t } = useI18n();
  const audioRef = useRef(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speedIdx, setSpeedIdx] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !episode?.enclosure_url) return;
    setCurrentTime(0);
    setDuration(0);
    audio.playbackRate = SPEEDS[speedIdx];
    if (isPlaying) {
      audio.play().catch(() => onPlayingChange(false));
    }
  }, [episode?.id, episode?.enclosure_url]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.play().catch(() => onPlayingChange(false));
    } else {
      audio.pause();
    }
  }, [isPlaying, onPlayingChange]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = SPEEDS[speedIdx];
    }
  }, [speedIdx]);

  if (!episode?.enclosure_url) return null;

  const seekBy = (delta) => {
    const audio = audioRef.current;
    if (!audio) return;
    const next = Math.max(0, Math.min(duration || 0, audio.currentTime + delta));
    audio.currentTime = next;
    setCurrentTime(next);
  };

  const handleSeek = (e) => {
    const val = Number(e.target.value);
    if (audioRef.current && Number.isFinite(val)) {
      audioRef.current.currentTime = val;
      setCurrentTime(val);
    }
  };

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shadow-lg px-4 py-2.5">
      <audio
        ref={audioRef}
        src={episode.enclosure_url}
        preload="metadata"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onEnded={() => onPlayingChange(false)}
      />

      <div className="max-w-6xl mx-auto flex items-center gap-3 sm:gap-4">
        {/* Episode info */}
        <button
          type="button"
          onClick={() => onSelectEpisode?.(episode)}
          className="flex items-center gap-2.5 min-w-0 flex-1 sm:flex-none sm:w-64 text-left group cursor-pointer"
        >
          {episode.image_url ? (
            <img
              src={episode.image_url}
              alt=""
              className="w-10 h-10 rounded-lg object-cover shrink-0 bg-slate-100 dark:bg-slate-800"
            />
          ) : (
            <div className="w-10 h-10 rounded-lg bg-orange-500/10 text-orange-500 flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
          )}
          <div className="min-w-0">
            <div className="text-xs font-semibold truncate text-slate-900 dark:text-slate-100 group-hover:text-orange-500 transition">
              {episode.title}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {episode.feed_title}
            </div>
          </div>
        </button>

        {/* Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => seekBy(-15)}
            title="-15s"
            className="hidden sm:inline-flex p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onPlayingChange(!isPlaying)}
            aria-label={isPlaying ? t('articles.pauseEpisode') : t('articles.playEpisode')}
            className="w-9 h-9 rounded-full bg-orange-500 hover:bg-orange-600 text-white flex items-center justify-center shadow-sm cursor-pointer transition"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 ml-0.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => seekBy(30)}
            title="+30s"
            className="hidden sm:inline-flex p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RotateCw className="w-4 h-4" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="hidden md:flex items-center gap-2 flex-1 min-w-0">
          <span className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400 w-11 text-right">
            {formatDuration(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={1}
            value={Math.min(currentTime, duration || 0)}
            onChange={handleSeek}
            className="flex-1 accent-orange-500 cursor-pointer h-1.5"
          />
          <span className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400 w-11">
            {formatDuration(duration)}
          </span>
        </div>

        {/* Speed & Close */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setSpeedIdx((i) => (i + 1) % SPEEDS.length)}
            className="px-2 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 tabular-nums cursor-pointer"
          >
            {SPEEDS[speedIdx]}x
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('articles.closePlayer')}
            title={t('articles.closePlayer')}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
