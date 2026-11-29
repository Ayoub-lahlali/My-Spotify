import React, { useState } from "react";
import { DEFAULT_COVER, getYouTubeId } from "../utils/youtube";
import { saveAudioFile } from "../utils/audioStorage";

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
  const [audioFile, setAudioFile] = useState(null);
  const [cover, setCover] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setAudioFile(file);

    if (file && !title.trim()) {
      const cleanName = file.name.replace(/\.[^/.]+$/, "");
      setTitle(cleanName);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSuccessMsg("");

    const trimmedUrl = mediaUrl.trim();

    if (!audioFile && !trimmedUrl) {
      setFormError("عفاك اختار ملف صوتي من الهاتف أو لصق رابط يوتيوب/صوت.");
      return;
    }

    if (!audioFile && (!title.trim() || !artist.trim())) {
      setFormError("عفاك عمّر اسم الأغنية واسم الفنان مع الرابط.");
      return;
    }

    setIsSaving(true);

    try {
      const trackId = Date.now();

      if (audioFile) {
        await saveAudioFile(trackId, audioFile);

        const fallbackTitle = audioFile.name.replace(/\.[^/.]+$/, "");
        const newTrack = {
          id: trackId,
          title: title.trim() || fallbackTitle,
          artist: artist.trim() || "ملف من الهاتف",
          album: "Offline Library",
          duration: "03:00",
          cover: cover.trim() || DEFAULT_COVER,
          audioUrl: "",
          youtubeId: null,
          isLocalFile: true,
        };

        onAddTrack(newTrack, false, true);
      } else {
        const ytId = getYouTubeId(trimmedUrl);
        const autoCover = ytId
          ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
          : DEFAULT_COVER;

        const newTrack = {
          id: trackId,
          title: title.trim(),
          artist: artist.trim(),
          album: ytId ? "YouTube" : "Added by You",
          duration: "03:00",
          cover: cover.trim() || autoCover,
          audioUrl: trimmedUrl,
          youtubeId: ytId,
          isLocalFile: false,
        };

        onAddTrack(newTrack, Boolean(ytId), false);
      }

      setTitle("");
      setArtist("");
      setMediaUrl("");
      setAudioFile(null);
      setCover("");
    } catch (_) {
      setFormError("وقع مشكل أثناء حفظ الملف الصوتي محلياً.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-lg bg-zinc-900/90 border border-zinc-800 rounded-2xl p-6">
      <h2 className="text-2xl font-bold mb-1">إضافة أغنية جديدة</h2>
      <p className="text-sm text-zinc-400 mb-5">
        اختار ملف صوتي من الهاتف باش يخدم بلا إنترنت، أو لصق رابط يوتيوب/صوتي.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="block text-sm text-zinc-300 mb-1">
            ملف صوتي من الهاتف (يشتغل بلا إنترنت)
          </label>
          <input
            type="file"
            accept="audio/*"
            onChange={handleFileChange}
            className="w-full bg-zinc-800 text-sm text-zinc-200 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:bg-green-500 file:text-black file:font-semibold hover:file:bg-green-400 rounded-lg p-1.5 cursor-pointer"
          />
          {audioFile && (
            <p className="text-xs text-green-400 mt-1">
              الملف المختار: {audioFile.name}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm text-zinc-300 mb-1">
            اسم الأغنية {!audioFile && "*"}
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
            اسم الفنان {!audioFile && "*"}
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
            أو رابط يوتيوب / رابط صوتي {!audioFile && "*"}
          </label>
          <input
            type="url"
            value={mediaUrl}
            onChange={(e) => setMediaUrl(e.target.value)}
            disabled={Boolean(audioFile)}
            placeholder="https://www.youtube.com/watch?v=... أو https://youtu.be/..."
            className="w-full bg-zinc-800 disabled:opacity-50 text-white px-4 py-2.5 rounded-lg outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        <div>
          <label className="block text-sm text-zinc-300 mb-1">
            رابط صورة الغلاف (اختياري)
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
            disabled={isSaving}
            className="bg-green-500 hover:bg-green-400 disabled:opacity-60 text-black font-bold px-5 py-2.5 rounded-full text-sm transition cursor-pointer"
          >
            {isSaving ? "جاري الحفظ..." : "حفظ الأغنية"}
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