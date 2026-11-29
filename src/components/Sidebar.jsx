import React from "react";

export default function Sidebar({
  activeTab,
  setActiveTab,
  likedCount,
  onGoHome,
  onOpenAdd,
}) {
  const handleHomeClick = () => {
    if (typeof onGoHome === "function") {
      onGoHome();
    } else {
      setActiveTab("home");
    }
  };

  return (
    <aside className="w-full md:w-60 bg-black p-4 md:p-5 flex flex-col gap-4 md:gap-6 border-b md:border-b-0 md:border-r border-zinc-800">
      <button
        type="button"
        onClick={handleHomeClick}
        className="text-left text-2xl font-bold text-green-500 hover:text-green-400 transition cursor-pointer w-fit"
      >
        Youbify
      </button>

      <nav className="flex flex-row flex-wrap md:flex-col gap-2">
        <button
          type="button"
          onClick={handleHomeClick}
          className={`text-left px-3 py-2 rounded-lg font-medium transition cursor-pointer ${
            activeTab === "home"
              ? "bg-zinc-800 text-white"
              : "text-zinc-400 hover:text-white"
          }`}
        >
          الرئيسية
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("liked")}
          className={`text-left px-3 py-2 rounded-lg font-medium transition cursor-pointer ${
            activeTab === "liked"
              ? "bg-zinc-800 text-white"
              : "text-zinc-400 hover:text-white"
          }`}
        >
          المفضلة ({likedCount})
        </button>

        <button
          type="button"
          onClick={onOpenAdd}
          className={`text-left px-3 py-2 rounded-lg font-medium transition cursor-pointer ${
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