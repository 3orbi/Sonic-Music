import { createContext, useContext, useState, useRef, useCallback, useEffect, ReactNode } from "react";
import type { Track } from "@/data/musicData";

// Cache of resolved iTunes preview URLs so we don't re-fetch
const previewCache = new Map<string, string>();

const fetchItunesPreview = async (track: Track): Promise<string> => {
  const key = `${track.artistName} ${track.title}`;
  if (previewCache.has(key)) return previewCache.get(key)!;
  try {
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(key)}&entity=song&limit=3`
    );
    const data = await res.json();
    const match = data.results?.find(
      (r: any) => r.previewUrl && r.artistName?.toLowerCase().includes(track.artistName.toLowerCase().split(" ")[0])
    );
    const url = match?.previewUrl || track.audioUrl;
    previewCache.set(key, url);
    return url;
  } catch {
    return track.audioUrl;
  }
};

const isPlaceholderAudio = (url: string) => !url || url.includes("soundhelix");

interface PlayerContextType {
  // State
  currentTrack: Track | null;
  isPlaying: boolean;
  progress: number;       // 0-100
  currentTime: number;    // seconds
  duration: number;       // seconds
  volume: number;         // 0-100
  queue: Track[];
  queueIndex: number;
  shuffle: boolean;
  repeat: "off" | "all" | "one";
  liked: Set<string>;     // track IDs

  // Actions
  playTrack: (track: Track, trackList?: Track[]) => void;
  togglePlay: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  seekTo: (percent: number) => void;
  setVolume: (vol: number) => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  toggleLike: (trackId: string) => void;
  addToQueue: (track: Track) => void;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export const PlayerProvider = ({ children }: { children: ReactNode }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(70);
  const [queue, setQueue] = useState<Track[]>([]);
  const [queueIndex, setQueueIndex] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<"off" | "all" | "one">("off");
  const [liked, setLiked] = useState<Set<string>>(new Set());

  // Initialize audio element once
  useEffect(() => {
    const audio = new Audio();
    audio.volume = 0.7;
    audioRef.current = audio;

    const onTimeUpdate = () => {
      if (audio.duration) {
        setCurrentTime(audio.currentTime);
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };

    const onLoadedMetadata = () => {
      setDuration(audio.duration);
    };

    const onEnded = () => {
      handleTrackEnd();
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("ended", onEnded);
      audio.pause();
    };
  }, []);

  const resolveAndPlay = useCallback(async (track: Track) => {
    const audio = audioRef.current;
    if (!audio) return;
    let url = track.audioUrl;
    if (isPlaceholderAudio(url)) {
      url = await fetchItunesPreview(track);
      track.audioUrl = url;
    }
    audio.src = url;
    audio.play().catch(() => {});
    setIsPlaying(true);
  }, []);

  const handleTrackEnd = useCallback(() => {
    if (repeat === "one") {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
      }
      return;
    }

    setQueueIndex((prev) => {
      const nextIdx = prev + 1;
      if (nextIdx < queue.length) {
        const nextTrack = queue[nextIdx];
        setCurrentTrack(nextTrack);
        resolveAndPlay(nextTrack);
        return nextIdx;
      } else if (repeat === "all" && queue.length > 0) {
        const firstTrack = queue[0];
        setCurrentTrack(firstTrack);
        resolveAndPlay(firstTrack);
        return 0;
      } else {
        setIsPlaying(false);
        return prev;
      }
    });
  }, [repeat, queue, resolveAndPlay]);

  // Re-attach ended handler when repeat/queue changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onEnded = () => handleTrackEnd();
    audio.addEventListener("ended", onEnded);
    return () => audio.removeEventListener("ended", onEnded);
  }, [handleTrackEnd]);

  const playTrack = useCallback(async (track: Track, trackList?: Track[]) => {
    const audio = audioRef.current;
    if (!audio) return;

    if (trackList) {
      setQueue(trackList);
      const idx = trackList.findIndex((t) => t.id === track.id);
      setQueueIndex(idx >= 0 ? idx : 0);
    }

    setCurrentTrack(track);

    // Resolve real iTunes preview if current URL is a placeholder
    let url = track.audioUrl;
    if (isPlaceholderAudio(url)) {
      url = await fetchItunesPreview(track);
      track.audioUrl = url; // cache on the track object too
    }

    audio.src = url;
    audio.play().catch(() => {});
    setIsPlaying(true);
  }, []);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().catch(() => {});
      setIsPlaying(true);
    }
  }, [isPlaying, currentTrack]);

  const nextTrack = useCallback(() => {
    if (queue.length === 0) return;
    let nextIdx: number;

    if (shuffle) {
      nextIdx = Math.floor(Math.random() * queue.length);
    } else {
      nextIdx = (queueIndex + 1) % queue.length;
    }

    const track = queue[nextIdx];
    setQueueIndex(nextIdx);
    setCurrentTrack(track);
    resolveAndPlay(track);
  }, [queue, queueIndex, shuffle, resolveAndPlay]);

  const prevTrack = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }

    if (queue.length === 0) return;
    const prevIdx = queueIndex <= 0 ? queue.length - 1 : queueIndex - 1;
    const track = queue[prevIdx];
    setQueueIndex(prevIdx);
    setCurrentTrack(track);
    resolveAndPlay(track);
  }, [queue, queueIndex, resolveAndPlay]);

  const seekTo = useCallback((percent: number) => {
    const audio = audioRef.current;
    if (!audio || !audio.duration) return;
    audio.currentTime = (percent / 100) * audio.duration;
    setProgress(percent);
  }, []);

  const setVolume = useCallback((vol: number) => {
    setVolumeState(vol);
    if (audioRef.current) {
      audioRef.current.volume = vol / 100;
    }
  }, []);

  const toggleShuffle = useCallback(() => setShuffle((s) => !s), []);

  const toggleRepeat = useCallback(() => {
    setRepeat((r) => (r === "off" ? "all" : r === "all" ? "one" : "off"));
  }, []);

  const toggleLike = useCallback((trackId: string) => {
    setLiked((prev) => {
      const next = new Set(prev);
      if (next.has(trackId)) next.delete(trackId);
      else next.add(trackId);
      return next;
    });
  }, []);

  const addToQueue = useCallback((track: Track) => {
    setQueue((prev) => [...prev, track]);
  }, []);

  return (
    <PlayerContext.Provider
      value={{
        currentTrack, isPlaying, progress, currentTime, duration, volume,
        queue, queueIndex, shuffle, repeat, liked,
        playTrack, togglePlay, nextTrack, prevTrack, seekTo, setVolume,
        toggleShuffle, toggleRepeat, toggleLike, addToQueue,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayer = () => {
  const context = useContext(PlayerContext);
  if (!context) throw new Error("usePlayer must be used within a PlayerProvider");
  return context;
};

// Format seconds to "m:ss"
export const formatTime = (seconds: number): string => {
  if (!seconds || isNaN(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
};
