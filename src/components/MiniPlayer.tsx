import { usePlayer, formatTime } from "@/contexts/PlayerContext";
import { Button } from "@/components/ui/button";
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Shuffle, Repeat, Repeat1, Heart } from "lucide-react";

const MiniPlayer = () => {
  const {
    currentTrack, isPlaying, progress, currentTime, duration, volume,
    shuffle, repeat, liked,
    togglePlay, nextTrack, prevTrack, seekTo, setVolume,
    toggleShuffle, toggleRepeat, toggleLike,
  } = usePlayer();

  if (!currentTrack) {
    return (
      <div
        className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-center px-8 py-4"
        style={{
          backgroundColor: "rgba(24,24,24,0.97)",
          backdropFilter: "blur(20px)",
          borderTop: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <p className="text-sm text-sp-gray-300">Select a track to start listening</p>
      </div>
    );
  }

  const isLiked = liked.has(currentTrack.id);

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 flex items-center gap-6 px-4 md:px-8 py-3"
      style={{
        backgroundColor: "rgba(24,24,24,0.97)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderTop: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      {/* Track Info */}
      <div className="flex items-center gap-3 w-[200px] md:w-[260px] flex-shrink-0">
        <img
          src={currentTrack.cover}
          alt={currentTrack.title}
          className="w-12 h-12 rounded-md object-cover flex-shrink-0"
          onError={(e) => { (e.target as HTMLImageElement).src = "https://placehold.co/48x48/242424/727272?text=♪"; }}
        />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white truncate">{currentTrack.title}</p>
          <p className="text-xs text-sp-gray-200 truncate">{currentTrack.artistName}</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className={`w-8 h-8 rounded-full flex-shrink-0 ${isLiked ? "text-sp-green" : "text-sp-gray-300 hover:text-white"}`}
          onClick={() => toggleLike(currentTrack.id)}
        >
          <Heart size={16} fill={isLiked ? "currentColor" : "none"} />
        </Button>
      </div>

      {/* Controls + Progress */}
      <div className="flex-1 flex flex-col items-center gap-1 max-w-[600px]">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className={`w-8 h-8 rounded-full ${shuffle ? "text-sp-green" : "text-sp-gray-300 hover:text-white"}`}
            onClick={toggleShuffle}
          >
            <Shuffle size={14} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="w-8 h-8 rounded-full text-sp-gray-200 hover:text-white"
            onClick={prevTrack}
          >
            <SkipBack size={16} />
          </Button>
          <Button
            size="icon"
            className="w-9 h-9 rounded-full bg-white hover:bg-white/90 text-black"
            onClick={togglePlay}
          >
            {isPlaying ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="w-8 h-8 rounded-full text-sp-gray-200 hover:text-white"
            onClick={nextTrack}
          >
            <SkipForward size={16} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className={`w-8 h-8 rounded-full ${repeat !== "off" ? "text-sp-green" : "text-sp-gray-300 hover:text-white"}`}
            onClick={toggleRepeat}
          >
            {repeat === "one" ? <Repeat1 size={14} /> : <Repeat size={14} />}
          </Button>
        </div>
        <div className="flex items-center gap-3 w-full">
          <span className="text-[10px] text-sp-gray-300 font-medium w-10 text-right">
            {formatTime(currentTime)}
          </span>
          <div
            className="flex-1 h-1 rounded-full cursor-pointer relative group bg-sp-gray-600"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const percent = ((e.clientX - rect.left) / rect.width) * 100;
              seekTo(Math.max(0, Math.min(100, percent)));
            }}
          >
            <div
              className="h-full rounded-full bg-white group-hover:bg-sp-green transition-colors relative"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white opacity-0 group-hover:opacity-100 transition-opacity shadow" />
            </div>
          </div>
          <span className="text-[10px] text-sp-gray-300 font-medium w-10">
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* Volume */}
      <div className="hidden md:flex items-center gap-2 w-[140px] flex-shrink-0">
        <Button
          variant="ghost"
          size="icon"
          className="w-7 h-7 rounded-full text-sp-gray-300 hover:text-white"
          onClick={() => setVolume(volume === 0 ? 70 : 0)}
        >
          {volume === 0 ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </Button>
        <div
          className="flex-1 h-1 rounded-full cursor-pointer relative group bg-sp-gray-600"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const percent = ((e.clientX - rect.left) / rect.width) * 100;
            setVolume(Math.max(0, Math.min(100, percent)));
          }}
        >
          <div
            className="h-full rounded-full bg-white group-hover:bg-sp-green transition-colors"
            style={{ width: `${volume}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default MiniPlayer;
