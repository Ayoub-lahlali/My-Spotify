import React from "react";

export default function TrackCard({
  track,
  folders = [],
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

  return (
    <div
      onClick={() => onSelect(track.id)}
      className={`p-3.5 sm:p-4 rounded-xl cursor-pointer transition border ${
        isCurrent
          ? "bg-zinc-800 border-green-500/60"
          : "bg-zinc-900/80 border-zinc-800 hover:bg-zinc-800/80"
      }`}
    >
      <img
        src={track.cover}
        alt={track.title}
        className="w-full h-44 sm:h-40 object-cover rounded-lg mb-3"
      />
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-semibold text-base truncate">{track.title}</h3>
          <p className="text-sm text-zinc-400 truncate">{track.artist}</p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={(e) => onToggleLike(e, track.id)}
            className={`text-lg px-1.5 ${
              isLiked ? "text-green-500" : "text-zinc-400 hover:text-white"
            }`}
            title="إضافة للمفضلة"
          >
            {isLiked ? "♥" : "♡"}
          </button>
          <button
            type="button"
            onClick={(e) => onDelete(e, track.id)}
            className="text-xs text-zinc-500 hover:text-red-400 px-1.5 py-1"
            title="حذف الأغنية"
          >
            حذف
          </button>
        </div>
      </div>

      {onToggleFolder && folders.length > 0 && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="mt-3 pt-2.5 border-t border-zinc-800"
        >
          <span className="block text-xs text-zinc-400 mb-1.5">المجلدات:</span>
          <div className="flex flex-wrap gap-1.5">
            {folders.map((folder) => {
              const isInFolder = assignedFolderIds.includes(folder.id);
              return (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => onToggleFolder(track.id, folder.id)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium transition cursor-pointer border ${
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
        </div>
      )}
    </div>
  );
}