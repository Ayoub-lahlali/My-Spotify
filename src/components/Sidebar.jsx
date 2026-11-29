import React from "react";

export default function Sidebar({ activeTab, setActiveTab, likedCount, onOpenAdd }) {
  return (
    <aside className="w-full md:w-60 bg-black p-4 md:p-5 flex flex-col gap-4 md:gap-6 border-b md:border-b-0 md:border-r border-zinc-800">
      <h1 className="text-2xl font-bold text-green-500">My Spotify</h1>

      <nav className="flex flex-row flex-wrap md:flex-col gap-2">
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