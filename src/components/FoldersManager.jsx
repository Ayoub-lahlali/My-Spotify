import React, { useState } from "react";

export default function FoldersManager({
  folders,
  tracks,
  selectedFolderId,
  onSelectFolder,
  onCreateFolder,
  onDeleteFolder,
}) {
  const [folderName, setFolderName] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = folderName.trim();
    if (!cleanName) {
      setError("عفاك اكتب اسم المجلد.");
      return;
    }

    const duplicate = folders.some(
      (f) => f.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (duplicate) {
      setError("هاد المجلد راه كاين.");
      return;
    }

    onCreateFolder(cleanName);
    setFolderName("");
    setError("");
  };

  const countInFolder = (id) =>
    tracks.filter((track) =>
      Array.isArray(track.folderIds)
        ? track.folderIds.includes(id)
        : track.folderId === id
    ).length;

  return (
    <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
        <div>
          <h3 className="text-sm font-bold text-white">المجلدات</h3>
          <p className="text-xs text-zinc-400">
            إلا حذفتي مجلد، أغانيه كيبقاو في المكتبة العامة.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={folderName}
            onChange={(e) => {
              setFolderName(e.target.value);
              if (error) setError("");
            }}
            placeholder="اسم مجلد جديد..."
            className="bg-zinc-800 text-white text-sm px-3 py-1.5 rounded-lg outline-none focus:ring-2 focus:ring-green-500"
          />
          <button
            type="submit"
            className="bg-green-500 hover:bg-green-400 text-black font-semibold text-xs sm:text-sm px-3.5 py-1.5 rounded-lg transition cursor-pointer shrink-0"
          >
            + مجلد
          </button>
        </form>
      </div>

      {error && <p className="text-xs text-red-400 mb-3">{error}</p>}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onSelectFolder("ALL")}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
            selectedFolderId === "ALL"
              ? "bg-green-500 text-black"
              : "bg-zinc-800 text-zinc-200 hover:bg-zinc-700"
          }`}
        >
          المكتبة العامة ({tracks.length})
        </button>

        {folders.map((folder) => {
          const active = selectedFolderId === folder.id;
          return (
            <div
              key={folder.id}
              className={`flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full text-xs border transition ${
                active
                  ? "bg-zinc-800 border-green-500 text-white"
                  : "bg-zinc-900 border-zinc-700 text-zinc-300 hover:border-zinc-500"
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectFolder(folder.id)}
                className="font-medium cursor-pointer"
              >
                {folder.name} ({countInFolder(folder.id)})
              </button>

              <button
                type="button"
                onClick={() => onDeleteFolder(folder.id)}
                title={`حذف ${folder.name}`}
                aria-label={`حذف ${folder.name}`}
                className="w-5 h-5 rounded-full flex items-center justify-center text-zinc-400 hover:text-red-400 hover:bg-red-950/50 transition cursor-pointer"
              >
                ✕
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}