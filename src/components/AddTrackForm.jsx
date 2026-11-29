import React, { useState } from "react";
import { DEFAULT_COVER, getYouTubeId } from "../utils/youtube";
import { saveAudioFile, saveCoverImage } from "../utils/audioStorage";

export default function AddTrackForm({
  onAddTrack,
  onAddMultipleTracks,
  onBackHome,
  formError,
  setFormError,
  successMsg,
  setSuccessMsg,
}) {
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [audioFiles, setAudioFiles] = useState([]);
  const [coverFile, setCoverFile] = useState(null);
  const [coverUrl, setCoverUrl] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const isBulkMode = audioFiles.length > 1;
  const singleAudioFile = audioFiles.length === 1 ? audioFiles[0] : null;

  const handleAudioChange = (e) => {
    const files = Array.from(e.target.files || []);
    setAudioFiles(files);

    if (files.length === 1 && !title.trim()) {
      const cleanName = files[0].name.replace(/\.[^/.]+$/, "");
      setTitle(cleanName);
    }
  };

  const handleCoverFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setCoverFile(file);
    if (file) {
      setCoverUrl("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSuccessMsg("");

    const trimmedUrl = mediaUrl.trim();
    const trimmedCoverUrl = coverUrl.trim();

    if (audioFiles.length === 0 && !trimmedUrl) {
      setFormError(
        "عفاك اختار ملف صوتي أو عدة ملفات من الهاتف، أو لصق رابط."
      );
      return;
    }

    if (audioFiles.length === 0 && (!title.trim() || !artist.trim())) {
      setFormError("عفاك عمّر اسم الأغنية واسم الفنان مع الرابط.");
      return;
    }

    setIsSaving(true);

    try {
      const baseId = Date.now();

      if (audioFiles.length > 0) {
        const createdTracks = [];

        for (let i = 0; i < audioFiles.length; i++) {
          const file = audioFiles[i];
          const trackId = baseId + i;
          await saveAudioFile(trackId, file);

          let hasLocalCover = false;
          if (coverFile) {
            await saveCoverImage(trackId, coverFile);
            hasLocalCover = true;
          }

          const fallbackTitle = file.name.replace(/\.[^/.]+$/, "");
          const trackTitle =
            audioFiles.length === 1
              ? title.trim() || fallbackTitle
              : fallbackTitle;

          createdTracks.push({
            id: trackId,
            title: trackTitle,
            artist: artist.trim() || "ملف من الهاتف",
            album: "Offline Library",
            duration: "03:00",
            cover: hasLocalCover ? "" : trimmedCoverUrl || DEFAULT_COVER,
            hasLocalCover,
            audioUrl: "",
            youtubeId: null,
            isLocalFile: true,
          });
        }

        if (
          createdTracks.length > 1 &&
          typeof onAddMultipleTracks === "function"
        ) {
          onAddMultipleTracks(createdTracks);
        } else {
          onAddTrack(createdTracks[0], false, true);
        }
      } else {
        const ytId = getYouTubeId(trimmedUrl);
        const autoCover = ytId
          ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
          : DEFAULT_COVER;

        let hasLocalCover = false;
        if (coverFile) {
          await saveCoverImage(baseId, coverFile);
          hasLocalCover = true;
        }

        const newTrack = {
          id: baseId,
          title: title.trim(),
          artist: artist.trim(),
          album: ytId ? "YouTube" : "Added by You",
          duration: "03:00",
          cover: hasLocalCover ? "" : trimmedCoverUrl || autoCover,
          hasLocalCover,
          audioUrl: trimmedUrl,
          youtubeId: ytId,
          isLocalFile: false,
        };

        onAddTrack(newTrack, Boolean(ytId), false);
      }

      setTitle("");
      setArtist("");
      setMediaUrl("");
      setAudioFiles([]);
      setCoverFile(null);
      setCoverUrl("");
    } catch (_) {
      setFormError("وقع مشكل أثناء حفظ الملفات محلياً.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-lg bg-zinc-900/90 border border-zinc-800 rounded-2xl p-6">
      <h2 className="text-2xl font-bold mb-1">إضافة أغنية جديدة</h2>
      <p className="text-sm text-zinc-400 mb-5">
        اختار ملف صوتي أو عدة ملفات من الهاتف مع صورة غلاف محلية، أو لصق رابط.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="block text-sm text-zinc-300 mb-1">
            ملف صوتي أو عدة ملفات من الهاتف (يشتغل بلا إنترنت)
          </label>
          <input
            type="file"
            accept="audio/*"
            multiple
            onChange={handleAudioChange}
            className="w-full bg-zinc-800 text-sm text-zinc-200 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:bg-green-500 file:text-black file:font-semibold hover:file:bg-green-400 rounded-lg p-1.5 cursor-pointer"
          />
          {audioFiles.length > 0 && (
            <p className="text-xs text-green-400 mt-1">
              {singleAudioFile
                ? `الملف المختار: ${singleAudioFile.name}`
                : `تم اختيار ${audioFiles.length} ملفات صوتية`}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm text-zinc-300 mb-1">
            صورة الغلاف من الهاتف (اختياري - تشتغل بلا إنترنت)
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleCoverFileChange}
            className="w-full bg-zinc-800 text-sm text-zinc-200 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:bg-zinc-700 file:text-white file:font-semibold hover:file:bg-zinc-600 rounded-lg p-1.5 cursor-pointer"
          />
          {coverFile && (
            <p className="text-xs text-green-400 mt-1">
              الصورة المختارة: {coverFile.name}
            </p>
          )}
        </div>

        {!isBulkMode && (
          <div>
            <label className="block text-sm text-zinc-300 mb-1">
              اسم الأغنية {audioFiles.length === 0 && "*"}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: Lofi Chill Mix"
              className="w-full bg-zinc-800 text-white px-4 py-2.5 rounded-lg outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
        )}

        <div>
          <label className="block text-sm text-zinc-300 mb-1">
            اسم الفنان {audioFiles.length === 0 && "*"}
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
            أو رابط يوتيوب / رابط صوتي {audioFiles.length === 0 && "*"}
          </label>
          <input
            type="url"
            value={mediaUrl}
            onChange={(e) => setMediaUrl(e.target.value)}
            disabled={audioFiles.length > 0}
            placeholder="https://www.youtube.com/watch?v=... أو https://youtu.be/..."
            className="w-full bg-zinc-800 disabled:opacity-50 text-white px-4 py-2.5 rounded-lg outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        {!coverFile && (
          <div>
            <label className="block text-sm text-zinc-300 mb-1">
              أو رابط صورة الغلاف (اختياري)
            </label>
            <input
              type="url"
              value={coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full bg-zinc-800 text-white px-4 py-2.5 rounded-lg outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
        )}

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