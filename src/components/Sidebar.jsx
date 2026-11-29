import React from "react";

export default function Sidebar({ activeTab, setActiveTab, likedCount, onOpenAdd }) {
  return (
    <aside className="w-60 bg-black p-5 flex flex-col gap-6 border-r border-zinc-800">
      <h1 className="text-2xl font-bold text-green-500">My Spotify</h1>

      <nav className="flex flex-col gap-2">
        <button
          onClick={() => setActiveTab("home")}
          className={`text-left px-3 py-2 rounded-lg font-medium transition ${
            activeTab === "home"
              ? "bg-zinc-800 text-white"
              : "text-zinc-400 hover:text-white"
          }`}
        >
          الرئيسية
        </button>

        <button
          onClick={() => setActiveTab("liked")}
          className={`text-left px-3 py-2 rounded-lg font-medium transition ${
            activeTab === "liked"
              ? "bg-zinc-800 text-white"
              : "text-zinc-400 hover:text-white"
          }`}
        >
          المفضلة ({likedCount})
        </button>

        <button
          onClick={onOpenAdd}
          className={`text-left px-3 py-2 rounded-lg font-medium transition ${
            activeTab === "add"
              ? "bg-green-500 text-black font-semibold"
              : "text-zinc-300 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          + إضافة أغنية
        </button>
      </nav>
    </aside>
  );
}