import React from "react";

function formatTime(sec) {
  if (!sec || Number.isNaN(sec)) return "00:00";
  const mins = Math.floor(sec / 60);
  const secs = Math.floor(sec % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function PlayerBar({
  track,
  isPlaying,
  currentTime,
  duration,
  volume,
  onPrev,
  onNext,
  onTogglePlay,
  onSeek,
  onVolumeChange,
}) {
  if (!track) return null;

  return (
    <footer className="fixed bottom-0 inset-x-0 bg-zinc-900/95 backdrop-blur border-t border-zinc-800 px-4 py-3">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full sm:w-1/3">
          <img
            src={track.cover}
            alt={track.title}
            className="w-12 h-12 rounded object-cover"
          />
          <div className="min-w-0">
            <p className="font-semibold text-sm truncate">{track.title}</p>
            <p className="text-xs text-zinc-400 truncate">{track.artist}</p>
          </div>
        </div>

        <div className="flex flex-col items-center gap-1.5 w-full sm:w-1/3">
          <div className="flex items-center gap-5">
            <button
              onClick={onPrev}
              className="text-zinc-300 hover:text-white text-sm"
            >
              السابقة
            </button>
            <button
              onClick={onTogglePlay}
              className="bg-green-500 hover:bg-green-400 text-black font-bold px-4 py-1.5 rounded-full text-sm"
            >
              {isPlaying ? "إيقاف" : "تشغيل"}
            </button>
            <button
              onClick={onNext}
              className="text-zinc-300 hover:text-white text-sm"
            >
              التالية
            </button>
          </div>

          <div className="flex items-center gap-2 w-full text-xs text-zinc-400">
            <span>{formatTime(currentTime)}</span>
            <input
              type="range"
              min={0}
              max={duration || 0}
              value={currentTime}
              onChange={onSeek}
              className="w-full accent-green-500 cursor-pointer"
            />
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        <div className="hidden sm:flex items-center justify-end gap-2 w-1/3">
          <span className="text-xs text-zinc-400">الصوت</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            className="w-24 accent-green-500 cursor-pointer"
          />
        </div>
      </div>
    </footer>
  );
}