import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Play, Search } from "lucide-react";
import { artists, tracks, genres, getArtistTracks } from "@/data/musicData";
import { usePlayer } from "@/contexts/PlayerContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=600&auto=format&fit=crop";

const fetchAlbumCover = async (artistName: string): Promise<string> => {
  try {
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(artistName)}&entity=album&limit=1`
    );
    const data = await res.json();
    if (data.results && data.results.length > 0) {
      return data.results[0].artworkUrl100.replace("100x100bb", "600x600bb");
    }
    return FALLBACK_IMAGE;
  } catch {
    return FALLBACK_IMAGE;
  }
};

const Discover = () => {
  const { playTrack } = usePlayer();
  const [activeGenre, setActiveGenre] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [coverUrls, setCoverUrls] = useState<Record<string, string>>({});
  const [loadingCovers, setLoadingCovers] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const loadCovers = async () => {
      setLoadingCovers(true);
      const entries: Record<string, string> = {};
      await Promise.allSettled(
        artists.map(async (artist) => {
          const url = await fetchAlbumCover(artist.name);
          entries[artist.id] = url;
        })
      );
      if (!cancelled) {
        setCoverUrls(entries);
        setLoadingCovers(false);
      }
    };
    loadCovers();
    return () => { cancelled = true; };
  }, []);

  const filteredArtists = artists.filter((artist) => {
    const matchesGenre =
      activeGenre === "all" ||
      artist.genre.toLowerCase().includes(activeGenre.toLowerCase());
    const matchesSearch =
      !searchQuery.trim() ||
      artist.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      artist.genre.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesGenre && matchesSearch;
  });

  const handlePlayArtist = (e: React.MouseEvent, artistId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const artistTracks = getArtistTracks(artistId);
    if (artistTracks.length) playTrack(artistTracks[0], artistTracks);
  };

  return (
    <div className="min-h-screen bg-background pt-28 pb-32 px-6 md:px-10 lg:px-16">
      <div className="max-w-[1400px] mx-auto">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">
            Découvrir
          </h1>
          <p className="mt-3 text-sp-gray-200 text-base max-w-xl">
            Explorez les artistes les plus influents. Plongez dans des univers musicaux uniques.
          </p>
        </div>

        {/* Search + Genre filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative w-full sm:w-80">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-sp-gray-300" />
            <Input
              placeholder="Rechercher un artiste..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-sp-gray-700 border-0 rounded-full h-11 text-sm text-white placeholder:text-sp-gray-300 focus-visible:ring-sp-green"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {genres.map((genre) => (
              <Button
                key={genre.id}
                size="sm"
                className={`rounded-full text-xs font-semibold transition-all ${
                  activeGenre === genre.id
                    ? "text-black"
                    : "bg-sp-gray-700 text-sp-gray-100 hover:bg-sp-gray-600 hover:text-white"
                }`}
                style={activeGenre === genre.id ? { backgroundColor: genre.color } : undefined}
                onClick={() => setActiveGenre(genre.id)}
              >
                {genre.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Artists grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
          {filteredArtists.map((artist) => (
            <Link
              to={`/artist/${artist.id}`}
              key={artist.id}
              className="group relative bg-sp-gray-800 rounded-xl p-4 hover:bg-sp-gray-700 transition-colors"
            >
              <div className="relative aspect-square rounded-lg overflow-hidden mb-3">
                {loadingCovers || !coverUrls[artist.id] ? (
                  <div className="w-full h-full bg-sp-gray-700 animate-pulse rounded-lg" />
                ) : (
                  <img
                    src={coverUrls[artist.id]}
                    alt={artist.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
                    }}
                  />
                )}
                <button
                  className="absolute bottom-2 right-2 w-11 h-11 bg-sp-green rounded-full flex items-center justify-center shadow-lg opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 hover:scale-105 hover:bg-sp-green-light"
                  onClick={(e) => handlePlayArtist(e, artist.id)}
                >
                  <Play size={20} fill="black" className="text-black ml-0.5" />
                </button>
              </div>
              <h3 className="text-sm font-bold text-white truncate">{artist.name}</h3>
              <p className="text-xs text-sp-gray-200 truncate mt-0.5">{artist.genre}</p>
              <p className="text-[10px] text-sp-gray-300 mt-1">{artist.monthlyListeners} listeners</p>
            </Link>
          ))}
        </div>

        {filteredArtists.length === 0 && (
          <div className="text-center py-20">
            <p className="text-sp-gray-300 text-lg">Aucun artiste trouvé</p>
            <p className="text-sp-gray-400 text-sm mt-2">Essayez un autre genre ou terme de recherche</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Discover;
