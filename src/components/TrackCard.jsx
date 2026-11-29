import React from "react";

export default function TrackCard({
  track,
  folders = [],
  isCurrent,
  isLiked,
  onSelect,
  onToggleLike,
  onDelete,
  onMoveToFolder,
}) {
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

      {onMoveToFolder && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="mt-3 pt-2.5 border-t border-zinc-800 flex items-center justify-between gap-2"
        >
          <span className="text-xs text-zinc-400 shrink-0">المجلد:</span>
          <select
            value={track.folderId || ""}
            onChange={(e) =>
              onMoveToFolder(track.id, e.target.value ? e.target.value : null)
            }
            aria-label={`نقل ${track.title} إلى مجلد`}
            className="bg-zinc-800 text-xs text-zinc-200 px-2.5 py-1 rounded-lg outline-none focus:ring-2 focus:ring-green-500 max-w-[70%] truncate cursor-pointer"
          >
            <option value="">المكتبة العامة</option>
            {folders.map((folder) => (
              <option key={folder.id} value={folder.id}>
                {folder.name}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}