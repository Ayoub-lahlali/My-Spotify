import React, { useEffect, useRef, useState } from "react";
import { initialTracks } from "./data/tracks";
import { getYouTubeId } from "./utils/youtube";
import { loadFolders, saveFolders } from "./utils/foldersStorage";
import {
  deleteAudioFile,
  deleteCoverImage,
  getAudioFile,
  getCoverImage,
} from "./utils/audioStorage";
import Sidebar from "./components/Sidebar";
import AddTrackForm from "./components/AddTrackForm";
import TrackCard from "./components/TrackCard";
import PlayerBar from "./components/PlayerBar";
import FoldersManager from "./components/FoldersManager";

const getTrackFolderIds = (track) => {
  if (Array.isArray(track.folderIds)) return track.folderIds;
  if (track.folderId) return [track.folderId];
  return [];
};

export default function App() {
  const [tracks, setTracks] = useState(() => {
    try {
      const saved = localStorage.getItem("my_spotify_tracks");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (_) {}
    return initialTracks;
  });

  const [folders, setFolders] = useState(() => loadFolders());
  const [selectedFolderId, setSelectedFolderId] = useState("ALL");

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("home");

  const [likedIds, setLikedIds] = useState(() => {
    try {
      const saved = localStorage.getItem("liked_tracks");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (_) {}
    return [1];
  });

  const [formError, setFormError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [ytReady, setYtReady] = useState(false);
  const [localAudioUrl, setLocalAudioUrl] = useState("");
  const [localCoverUrls, setLocalCoverUrls] = useState({});

  const audioRef = useRef(null);
  const ytPlayerRef = useRef(null);
  const ytContainerRef = useRef(null);
  const isPlayingRef = useRef(isPlaying);
  const currentYtIdRef = useRef(null);

  const safeIndex = Math.min(currentIndex, Math.max(tracks.length - 1, 0));
  const currentTrack = tracks[safeIndex];
  const currentYtId =
    currentTrack && !currentTrack.isLocalFile
      ? currentTrack.youtubeId || getYouTubeId(currentTrack.audioUrl)
      : null;

  const activeAudioSrc = currentTrack?.isLocalFile
    ? localAudioUrl
    : currentTrack?.audioUrl || "";

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    currentYtIdRef.current = currentYtId;
  }, [currentYtId]);

  useEffect(() => {
    try {
      localStorage.setItem("my_spotify_tracks", JSON.stringify(tracks));
    } catch (_) {}
  }, [tracks]);

  useEffect(() => {
    saveFolders(folders);
  }, [folders]);

  useEffect(() => {
    try {
      localStorage.setItem("liked_tracks", JSON.stringify(likedIds));
    } catch (_) {}
  }, [likedIds]);

  useEffect(() => {
    let activeUrl = "";
    let cancelled = false;

    async function loadLocalTrack() {
      if (!currentTrack?.isLocalFile) {
        setLocalAudioUrl("");
        return;
      }

      const blob = await getAudioFile(currentTrack.id);
      if (cancelled) return;

      if (blob) {
        activeUrl = URL.createObjectURL(blob);
        setLocalAudioUrl(activeUrl);
      } else {
        setLocalAudioUrl("");
      }
    }

    loadLocalTrack();

    return () => {
      cancelled = true;
      if (activeUrl) {
        URL.revokeObjectURL(activeUrl);
      }
    };
  }, [currentTrack?.id, currentTrack?.isLocalFile]);

  useEffect(() => {
    let cancelled = false;
    const createdUrls = [];

    async function loadLocalCovers() {
      const localCoverTracks = tracks.filter((t) => t.hasLocalCover);
      if (localCoverTracks.length === 0) {
        setLocalCoverUrls({});
        return;
      }

      const entries = await Promise.all(
        localCoverTracks.map(async (track) => {
          const blob = await getCoverImage(track.id);
          if (!blob) return [track.id, ""];
          const url = URL.createObjectURL(blob);
          createdUrls.push(url);
          return [track.id, url];
        })
      );

      if (cancelled) {
        createdUrls.forEach((url) => URL.revokeObjectURL(url));
        return;
      }

      setLocalCoverUrls(Object.fromEntries(entries));
    }

    loadLocalCovers();

    return () => {
      cancelled = true;
      createdUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [tracks]);

  useEffect(() => {
    if (window.YT && window.YT.Player) {
      setYtReady(true);
      return;
    }

    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevCallback === "function") prevCallback();
      setYtReady(true);
    };

    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.body.appendChild(tag);
    }
  }, []);

  useEffect(() => {
    if (!ytReady || !ytContainerRef.current || ytPlayerRef.current) return;

    ytPlayerRef.current = new window.YT.Player(ytContainerRef.current, {
      height: "1",
      width: "1",
      videoId: currentYtId || "",
      playerVars: {
        autoplay: 0,
        controls: 0,
      },
      events: {
        onReady: (event) => {
          event.target.setVolume(Math.round(volume * 100));
          const activeId = currentYtIdRef.current;
          if (activeId) {
            if (isPlayingRef.current) {
              event.target.loadVideoById(activeId);
            } else {
              event.target.cueVideoById(activeId);
            }
          }
        },
        onStateChange: (event) => {
          const total = event.target.getDuration() || 0;
          if (total > 0) setDuration(total);

          if (event.data === 1) {
            setIsPlaying(true);
          } else if (event.data === 2) {
            setIsPlaying(false);
          } else if (event.data === 0) {
            setCurrentIndex((prev) => (tracks.length ? (prev + 1) % tracks.length : 0));
            setIsPlaying(true);
          }
        },
      },
    });
  }, [ytReady]);

  useEffect(() => {
    const player = ytPlayerRef.current;

    if (currentYtId) {
      if (audioRef.current) {
        audioRef.current.pause();
      }

      if (player && typeof player.loadVideoById === "function") {
        try {
          if (isPlaying) {
            player.loadVideoById(currentYtId);
          } else {
            player.cueVideoById(currentYtId);
          }
        } catch (_) {}
      }
    } else {
      if (player && typeof player.stopVideo === "function") {
        try {
          player.stopVideo();
        } catch (_) {}
      }

      if (audioRef.current && activeAudioSrc) {
        if (isPlaying) {
          audioRef.current.play().catch(() => setIsPlaying(false));
        } else {
          audioRef.current.pause();
        }
      }
    }
  }, [safeIndex, currentYtId, activeAudioSrc]);

  useEffect(() => {
    if (!currentTrack) return;

    if (currentYtId) {
      const player = ytPlayerRef.current;
      if (
        player &&
        typeof player.playVideo === "function" &&
        typeof player.pauseVideo === "function"
      ) {
        try {
          if (isPlaying) {
            player.playVideo();
          } else {
            player.pauseVideo();
          }
        } catch (_) {}
      }
    } else if (audioRef.current && activeAudioSrc) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, activeAudioSrc]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
    const player = ytPlayerRef.current;
    if (player && typeof player.setVolume === "function") {
      try {
        player.setVolume(Math.round(volume * 100));
      } catch (_) {}
    }
  }, [volume]);

  useEffect(() => {
    if (!currentYtId || !isPlaying) return;

    const interval = setInterval(() => {
      const player = ytPlayerRef.current;
      if (player && typeof player.getCurrentTime === "function") {
        try {
          const now = player.getCurrentTime() || 0;
          const total = player.getDuration() || 0;
          setCurrentTime(now);
          if (total > 0) setDuration(total);
        } catch (_) {}
      }
    }, 500);

    return () => clearInterval(interval);
  }, [currentYtId, isPlaying]);

  const handleGoHome = () => {
    setActiveTab("home");
    setSelectedFolderId("ALL");
    setSearchQuery("");
    setFormError("");
    setSuccessMsg("");
  };

  const handleCreateFolder = (name) => {
    const newFolder = {
      id: `folder-${Date.now()}`,
      name,
    };
    setFolders((prev) => [...prev, newFolder]);
  };

  const handleDeleteFolder = (folderId) => {
    setFolders((prev) => prev.filter((folder) => folder.id !== folderId));
    setTracks((prev) =>
      prev.map((track) => {
        const nextIds = getTrackFolderIds(track).filter((id) => id !== folderId);
        return { ...track, folderIds: nextIds, folderId: null };
      })
    );
    if (selectedFolderId === folderId) {
      setSelectedFolderId("ALL");
    }
  };

  const handleToggleTrackFolder = (trackId, folderId) => {
    setTracks((prev) =>
      prev.map((track) => {
        if (track.id !== trackId) return track;
        const currentIds = getTrackFolderIds(track);
        const exists = currentIds.includes(folderId);
        const nextIds = exists
          ? currentIds.filter((id) => id !== folderId)
          : [...currentIds, folderId];
        return { ...track, folderIds: nextIds, folderId: null };
      })
    );
  };

  const handleSelectTrack = (trackId) => {
    const index = tracks.findIndex((t) => t.id === trackId);
    setCurrentTime(0);
    setDuration(0);
    if (index === -1) return;

    if (safeIndex === index) {
      setIsPlaying((prev) => !prev);
    } else {
      setCurrentIndex(index);
      setIsPlaying(true);
    }
  };

  const handleNext = () => {
    setCurrentTime(0);
    setDuration(0);
    if (tracks.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % tracks.length);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setCurrentTime(0);
    setDuration(0);
    if (tracks.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
    setIsPlaying(true);
  };

  const toggleLike = (e, id) => {
    e.stopPropagation();
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDeleteTrack = async (e, id) => {
    e.stopPropagation();
    const targetTrack = tracks.find((track) => track.id === id);
    if (targetTrack?.isLocalFile) {
      await deleteAudioFile(id).catch(() => {});
    }
    if (targetTrack?.hasLocalCover) {
      await deleteCoverImage(id).catch(() => {});
    }
    setTracks((prev) => prev.filter((track) => track.id !== id));
    setLikedIds((prev) => prev.filter((item) => item !== id));
  };

  const handleAddTrack = (newTrack, isYouTube, isOfflineLocal) => {
    const initialFolderIds =
      selectedFolderId !== "ALL"
        ? [selectedFolderId]
        : getTrackFolderIds(newTrack);

    const trackWithFolders = {
      ...newTrack,
      folderIds: initialFolderIds,
      folderId: null,
    };

    setTracks((prev) => [trackWithFolders, ...prev]);
    if (isOfflineLocal) {
      setSuccessMsg(
        "تخزن الملف الصوتي في الهاتف بنجاح! يقدر يخدم حتى بلا إنترنت."
      );
    } else {
      setSuccessMsg(
        isYouTube
          ? "تزادت الأغنية برابط يوتيوب بنجاح! كليكي عليها باش تشتغل."
          : "تزادت الأغنية بنجاح! تقدر تلقاها في الرئيسية."
      );
    }
  };

  const handleAddMultipleTracks = (newTracks) => {
    const baseFolderIds = selectedFolderId !== "ALL" ? [selectedFolderId] : [];
    const tracksWithFolders = newTracks.map((t) => ({
      ...t,
      folderIds: Array.from(new Set([...getTrackFolderIds(t), ...baseFolderIds])),
      folderId: null,
    }));

    setTracks((prev) => [...tracksWithFolders, ...prev]);
    setSuccessMsg(
      `تم حفظ ${tracksWithFolders.length} ملفات صوتية في الهاتف بنجاح! يقدرو يخدمو بلا إنترنت.`
    );
  };

  const handleSeek = (e) => {
    const newTime = Number(e.target.value);
    setCurrentTime(newTime);
    const player = ytPlayerRef.current;
    if (currentYtId && player && typeof player.seekTo === "function") {
      try {
        player.seekTo(newTime, true);
      } catch (_) {}
    } else if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
  };

  const resolveTrackCover = (track) =>
    track && track.hasLocalCover && localCoverUrls[track.id]
      ? { ...track, cover: localCoverUrls[track.id] }
      : track;

  const resolvedCurrentTrack = resolveTrackCover(currentTrack);

  const filteredTracks = tracks.filter((track) => {
    const matchesSearch =
      track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      track.artist.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === "home" || likedIds.includes(track.id);
    const trackFolders = getTrackFolderIds(track);
    const matchesFolder =
      activeTab !== "home" ||
      selectedFolderId === "ALL" ||
      trackFolders.includes(selectedFolderId);

    return matchesSearch && matchesTab && matchesFolder;
  });

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col justify-between pb-28">
      <div className="sr-only" aria-hidden="true">
        <div ref={ytContainerRef} />
      </div>

      {currentTrack && !currentYtId && activeAudioSrc && (
        <audio
          ref={audioRef}
          src={activeAudioSrc}
          onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
          onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
          onEnded={handleNext}
        />
      )}

      <div className="flex flex-col md:flex-row flex-1">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          likedCount={likedIds.length}
          onGoHome={handleGoHome}
          onOpenAdd={() => {
            setActiveTab("add");
            setFormError("");
            setSuccessMsg("");
          }}
        />

        <main className="flex-1 p-3.5 sm:p-6 bg-linear-to-b from-zinc-900 to-zinc-950">
          {activeTab === "add" ? (
            <AddTrackForm
              onAddTrack={handleAddTrack}
              onAddMultipleTracks={handleAddMultipleTracks}
              onBackHome={() => setActiveTab("home")}
              formError={formError}
              setFormError={setFormError}
              successMsg={successMsg}
              setSuccessMsg={setSuccessMsg}
            />
          ) : (
            <>
              <div className="flex flex-col gap-2.5 mb-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg sm:text-2xl font-bold truncate">
                    {activeTab === "home" ? "الأغاني المقترحة" : "الأغاني المفضلة"}
                  </h2>
                  <span className="text-xs text-zinc-400 shrink-0">
                    {filteredTracks.length} أغنية
                  </span>
                </div>

                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث عن أغنية أو فنان..."
                  className="bg-zinc-800/90 text-xs sm:text-sm text-white placeholder-zinc-400 px-3.5 py-2 rounded-full outline-none focus:ring-2 focus:ring-green-500 w-full sm:w-72"
                />
              </div>

              {activeTab === "home" && (
                <FoldersManager
                  folders={folders}
                  tracks={tracks}
                  selectedFolderId={selectedFolderId}
                  onSelectFolder={setSelectedFolderId}
                  onCreateFolder={handleCreateFolder}
                  onDeleteFolder={handleDeleteFolder}
                />
              )}

              {filteredTracks.length === 0 ? (
                <p className="text-zinc-400 text-sm mt-8 text-center">
                  لا توجد نتائج مطابقة.
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {filteredTracks.map((track, index) => (
                    <TrackCard
                      key={track.id}
                      index={index}
                      track={resolveTrackCover(track)}
                      folders={folders}
                      currentDuration={
                        currentTrack && track.id === currentTrack.id ? duration : 0
                      }
                      isCurrent={currentTrack && track.id === currentTrack.id}
                      isLiked={likedIds.includes(track.id)}
                      onSelect={handleSelectTrack}
                      onToggleLike={toggleLike}
                      onDelete={handleDeleteTrack}
                      onToggleFolder={handleToggleTrackFolder}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>

      <PlayerBar
        track={resolvedCurrentTrack}
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        volume={volume}
        onPrev={handlePrev}
        onNext={handleNext}
        onTogglePlay={() => setIsPlaying((prev) => !prev)}
        onSeek={handleSeek}
        onVolumeChange={setVolume}
      />
    </div>
  );
}