import React from "react";

function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return "";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export default function TrackCard({
  index = 0,
  track,
  folders = [],
  currentDuration = 0,
  isCurrent,
  isLiked,
  onSelect,
  onToggleLike,
  onDelete,
  onToggleFolder,
}) {
  const assignedFolderIds = Array.isArray(track.folderIds)
    ? track.folderIds
    : track.folderId
    ? [track.folderId]
    : [];

  const displayDuration = formatDuration(
    isCurrent && currentDuration > 0 ? currentDuration : track.duration
  );

  return (
    <div
      onClick={() => onSelect(track.id)}
      className={`px-3 py-2.5 rounded-xl cursor-pointer transition border ${
        isCurrent
          ? "bg-zinc-800/90 border-green-500/60"
          : "bg-zinc-900/70 border-zinc-800/80 hover:bg-zinc-800/70"
      }`}
    >
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <span className="w-4 text-xs text-zinc-400 text-center shrink-0">
            {isCurrent ? "▶" : index + 1}
          </span>

          <img
            src={track.cover}
            alt={track.title}
            className="w-11 h-11 rounded-md object-cover shrink-0"
          />

          <div className="min-w-0 flex-1">
            <h3
              className={`font-semibold text-sm truncate ${
                isCurrent ? "text-green-400" : "text-white"
              }`}
            >
              {track.title}
            </h3>
            <p className="text-xs text-zinc-400 truncate">{track.artist}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {displayDuration && (
            <span className="text-xs text-zinc-400 tabular-nums mr-1">
              {displayDuration}
            </span>
          )}

          <button
            type="button"
            onClick={(e) => onToggleLike(e, track.id)}
            className={`text-base px-1 ${
              isLiked ? "text-green-500" : "text-zinc-400 hover:text-white"
            }`}
            title="إضافة للمفضلة"
          >
            {isLiked ? "♥" : "♡"}
          </button>

          <button
            type="button"
            onClick={(e) => onDelete(e, track.id)}
            className="text-[11px] text-zinc-500 hover:text-red-400 px-1.5 py-0.5"
            title="حذف الأغنية"
          >
            حذف
          </button>
        </div>
      </div>

      {onToggleFolder && folders.length > 0 && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="mt-2 pt-2 border-t border-zinc-800/70 flex items-center gap-1.5 overflow-x-auto"
        >
          {folders.map((folder) => {
            const isInFolder = assignedFolderIds.includes(folder.id);
            return (
              <button
                key={folder.id}
                type="button"
                onClick={() => onToggleFolder(track.id, folder.id)}
                className={`px-2 py-0.5 rounded-full text-[11px] font-medium transition cursor-pointer border shrink-0 ${
                  isInFolder
                    ? "bg-green-500/20 border-green-500 text-green-300"
                    : "bg-zinc-800 border-zinc-700 text-zinc-300 hover:border-zinc-500"
                }`}
              >
                {isInFolder ? "✓ " : "+ "}
                {folder.name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}