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
    <footer className="fixed bottom-0 inset-x-0 bg-zinc-900/95 backdrop-blur border-t border-zinc-800 px-3 py-2 sm:px-4 sm:py-3">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2.5 w-full sm:w-1/3">
          <img
            src={track.cover}
            alt={track.title}
            className="w-10 h-10 sm:w-12 sm:h-12 rounded object-cover shrink-0"
          />
          <div className="min-w-0">
            <p className="font-semibold text-xs sm:text-sm truncate">{track.title}</p>
            <p className="text-[11px] sm:text-xs text-zinc-400 truncate">{track.artist}</p>
          </div>
        </div>

        <div className="flex flex-col items-center gap-1 w-full sm:w-1/3">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={onPrev}
              aria-label="السابقة"
              title="السابقة"
              className="text-zinc-300 hover:text-white transition cursor-pointer p-1"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-5 h-5"
              >
                <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
              </svg>
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? "إيقاف" : "تشغيل"}
              title={isPlaying ? "إيقاف" : "تشغيل"}
              className="bg-green-500 hover:bg-green-400 text-black w-9 h-9 rounded-full flex items-center justify-center transition cursor-pointer shrink-0"
            >
              {isPlaying ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-4 h-4"
                >
                  <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-4 h-4 translate-x-[0.5px]"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>

            <button
              type="button"
              onClick={onNext}
              aria-label="التالية"
              title="التالية"
              className="text-zinc-300 hover:text-white transition cursor-pointer p-1"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-5 h-5"
              >
                <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
              </svg>
            </button>
          </div>

          <div className="flex items-center gap-2 w-full text-[11px] sm:text-xs text-zinc-400">
            <span className="tabular-nums">{formatTime(currentTime)}</span>
            <input
              type="range"
              min={0}
              max={duration || 0}
              value={currentTime}
              onChange={onSeek}
              className="w-full accent-green-500 cursor-pointer h-1.5"
            />
            <span className="tabular-nums">{formatTime(duration)}</span>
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