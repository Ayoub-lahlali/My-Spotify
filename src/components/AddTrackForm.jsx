import React, { useState } from "react";
import { DEFAULT_COVER, getYouTubeId } from "../utils/youtube";

export default function AddTrackForm({
  onAddTrack,
  onBackHome,
  formError,
  setFormError,
  successMsg,
  setSuccessMsg,
}) {
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [cover, setCover] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");
    setSuccessMsg("");

    const trimmedUrl = mediaUrl.trim();
    if (!title.trim() || !artist.trim() || !trimmedUrl) {
      setFormError("عفاك عمّر اسم الأغنية، اسم الفنان، ورابط يوتيوب أو الصوت.");
      return;
    }

    const ytId = getYouTubeId(trimmedUrl);
    const autoCover = ytId
      ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
      : DEFAULT_COVER;

    const newTrack = {
      id: Date.now(),
      title: title.trim(),
      artist: artist.trim(),
      album: ytId ? "YouTube" : "Added by You",
      duration: "03:00",
      cover: cover.trim() || autoCover,
      audioUrl: trimmedUrl,
      youtubeId: ytId,
    };

    onAddTrack(newTrack, Boolean(ytId));
    setTitle("");
    setArtist("");
    setMediaUrl("");
    setCover("");
  };

  return (
    <div className="max-w-lg bg-zinc-900/90 border border-zinc-800 rounded-2xl p-6">
      <h2 className="text-2xl font-bold mb-1">إضافة أغنية جديدة</h2>
      <p className="text-sm text-zinc-400 mb-5">
        لصق رابط يوتيوب مباشرة (أو رابط صوتي) وغادي يتقاد أوتوماتيكياً.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="block text-sm text-zinc-300 mb-1">
            اسم الأغنية *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="مثال: Lofi Chill Mix"
            className="w-full bg-zinc-800 text-white px-4 py-2.5 rounded-lg outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        <div>
          <label className="block text-sm text-zinc-300 mb-1">
            اسم الفنان *
          </label>
          <input
            type="text"
            value={artist}
            onChange={(e) => setArtist(e.target.value)}
            placeholder="مثال: Atlas Beats"
            className="w-full bg-zinc-800 text-white px-4 py-2.5 rounded-lg outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        <div>
          <label className="block text-sm text-zinc-300 mb-1">
            رابط يوتيوب (أو رابط صوتي) *
          </label>
          <input
            type="url"
            value={mediaUrl}
            onChange={(e) => setMediaUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=... أو https://youtu.be/..."
            className="w-full bg-zinc-800 text-white px-4 py-2.5 rounded-lg outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        <div>
          <label className="block text-sm text-zinc-300 mb-1">
            رابط صورة الغلاف (اختياري - يأخذ صورة الفيديو تلقائياً)
          </label>
          <input
            type="url"
            value={cover}
            onChange={(e) => setCover(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className="w-full bg-zinc-800 text-white px-4 py-2.5 rounded-lg outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        {formError && (
          <p className="text-sm text-red-400 bg-red-950/50 border border-red-800/60 px-3 py-2 rounded-lg">
            {formError}
          </p>
        )}

        {successMsg && (
          <p className="text-sm text-green-400 bg-green-950/50 border border-green-800/60 px-3 py-2 rounded-lg">
            {successMsg}
          </p>
        )}

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            className="bg-green-500 hover:bg-green-400 text-black font-bold px-5 py-2.5 rounded-full text-sm transition cursor-pointer"
          >
            حفظ الأغنية
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="text-zinc-400 hover:text-white text-sm px-3 py-2 cursor-pointer"
          >
            رجوع للرئيسية
          </button>
        </div>
      </form>
    </div>
  );
}