import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "../components/Navbar";
import MiniPlayer from "../components/MiniPlayer";
import { usePlayer } from "@/contexts/PlayerContext";
import { artists, tracks, getArtistTracks } from "@/data/musicData";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ArrowRight, Plus, Play, Heart, Check } from "lucide-react";

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=600&auto=format&fit=crop";

// Cinematic hero banners — one is shown at random on each page reload.
// Images are fetched dynamically from iTunes based on the artist name.
const HOME_BANNERS = [
  { name: "Travis Scott", monthlyListeners: "52 300 000 auditeurs mensuels" },
  { name: "Rihanna", monthlyListeners: "62 700 000 auditeurs mensuels" },
  { name: "SZA", monthlyListeners: "45 800 000 auditeurs mensuels" },
  { name: "PNL", monthlyListeners: "8 200 000 auditeurs mensuels" },
  { name: "The Weeknd", monthlyListeners: "94 100 000 auditeurs mensuels" },
  { name: "Kanye West", monthlyListeners: "58 200 000 auditeurs mensuels" },
  { name: "Kendrick Lamar", monthlyListeners: "44 500 000 auditeurs mensuels" },
  { name: "Billie Eilish", monthlyListeners: "68 200 000 auditeurs mensuels" },
];


const fetchAlbumCover = async (searchTerm: string): Promise<string> => {
  try {
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(searchTerm)}&entity=album&limit=1`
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

// Hero image: try musicVideo (landscape thumbnail) first, then fall back to album artwork (square).
// Uses strict name matching to avoid wrong results on generic queries like "SZA".
const fetchHeroImage = async (artistName: string): Promise<string> => {
  const normalize = (s: string) => s.toLowerCase().trim();
  const target = normalize(artistName);

  try {
    // 1) Try a music video first for a more cinematic landscape shot
    const vidRes = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(artistName)}&entity=musicVideo&limit=15`
    );
    const vidData = await vidRes.json();
    const vidMatch = vidData.results?.find(
      (r: { artistName?: string }) => r.artistName && normalize(r.artistName) === target
    );
    if (vidMatch?.artworkUrl100) {
      return vidMatch.artworkUrl100.replace("100x100bb", "1200x1200bb");
    }

    // 2) Fall back to high-res album artwork
    const albRes = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(artistName)}&entity=album&limit=15`
    );
    const albData = await albRes.json();
    const albMatch = albData.results?.find(
      (r: { artistName?: string }) => r.artistName && normalize(r.artistName) === target
    );
    if (albMatch?.artworkUrl100) {
      return albMatch.artworkUrl100.replace("100x100bb", "1200x1200bb");
    }

    return FALLBACK_IMAGE;
  } catch {
    return FALLBACK_IMAGE;
  }
};

const trendingArtists = [
  artists.find((a) => a.id === "plk")!,
  artists.find((a) => a.id === "raye")!,
  artists.find((a) => a.id === "kanye")!,
  artists.find((a) => a.id === "pnl")!,
  artists.find((a) => a.id === "naika")!,
];

const discoveryArtists = [
  { ...artists.find((a) => a.id === "kaytranada")!, label: "New Release" },
  { ...artists.find((a) => a.id === "josman")!, label: "Featured" },
  { ...artists.find((a) => a.id === "daftpunk")!, label: "Editor's Choice" },
];

const latestReleases = [
  { track: tracks.find((t) => t.id === "t4")!, artistName: "RAYE", album: "My 21st Century Blues" },
  { track: tracks.find((t) => t.id === "t1")!, artistName: "PLK", album: "Grand Garçon" },
  { track: tracks.find((t) => t.id === "t18")!, artistName: "Rihanna", album: "Unapologetic" },
  { track: tracks.find((t) => t.id === "t16")!, artistName: "Stromae", album: "Cheese" },
];

const suggestedArtistsList = [
  artists.find((a) => a.id === "jcole")!,
  artists.find((a) => a.id === "tellier")!,
  artists.find((a) => a.id === "kendrick")!,
];

const genres = ["All Genres", "Ambient", "Neo-Classical", "Synthwave", "Lo-fi", "Experimental"];

// Collect all unique search terms to fetch
const allArtistNames = [
  ...trendingArtists.map((a) => a.name),
  ...discoveryArtists.map((a) => a.name),
  ...suggestedArtistsList.map((a) => a.name),
];
const allAlbumTerms = latestReleases.map((r) => `${r.artistName} ${r.album}`);

const Index = () => {
  const { playTrack } = usePlayer();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeGenre, setActiveGenre] = useState(0);
  const [followed, setFollowed] = useState<Set<string>>(new Set());
  const [coverUrls, setCoverUrls] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [featuredArtist, setFeaturedArtist] = useState(HOME_BANNERS[0]);
  const [heroImage, setHeroImage] = useState<string>("");
  const [subscribed, setSubscribed] = useState<Set<string>>(new Set());

  // Resolve the hero artist against our catalogue so we can link to their profile
  const heroArtist = artists.find((a) => a.name === featuredArtist.name);
  const isSubscribed = heroArtist ? subscribed.has(heroArtist.id) : false;

  const toggleSubscribe = (id: string) => {
    setSubscribed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  useEffect(() => {
    setFeaturedArtist(HOME_BANNERS[Math.floor(Math.random() * HOME_BANNERS.length)]);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setHeroImage("");
    fetchHeroImage(featuredArtist.name).then((url) => {
      if (!cancelled) setHeroImage(url);
    });
    return () => { cancelled = true; };
  }, [featuredArtist.name]);

  useEffect(() => {
    let cancelled = false;
    const loadAllCovers = async () => {
      setIsLoading(true);
      const urls: Record<string, string> = {};

      // Deduplicate artist names
      const uniqueArtists = [...new Set(allArtistNames)];

      await Promise.allSettled([
        // Fetch artist covers (keyed by artist name)
        ...uniqueArtists.map(async (name) => {
          urls[name] = await fetchAlbumCover(name);
        }),
        // Fetch album covers (keyed by "Artist Album")
        ...allAlbumTerms.map(async (term) => {
          urls[term] = await fetchAlbumCover(term);
        }),
      ]);

      if (!cancelled) {
        setCoverUrls(urls);
        setIsLoading(false);
      }
    };
    loadAllCovers();
    return () => { cancelled = true; };
  }, []);

  const toggleFollow = (id: string) => {
    setFollowed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  return (
    <div className="bg-[#F6F3F3] min-h-screen pb-24 flex flex-col pt-20 gap-24">
      <Navbar />

      {/* Hero Section — Cinematic Editorial, single random artist */}
      <style>{`
        @keyframes kenBurns {
          0%   { transform: scale(1.05) translate(0, 0); }
          100% { transform: scale(1.18) translate(-1.5%, -1%); }
        }
        .hero-kenburns {
          animation: kenBurns 18s ease-out forwards;
        }
      `}</style>
      <div className="w-full -mt-24">
        <div className="relative w-full h-[600px] overflow-hidden bg-[#1B1B1C]">
          {heroImage ? (
            <img
              key={featuredArtist.name}
              src={heroImage}
              alt={featuredArtist.name}
              className="hero-kenburns absolute inset-0 w-full h-full object-cover object-center"
              onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_IMAGE; }}
            />
          ) : (
            <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-[#2a2a2a] to-[#1B1B1C] animate-pulse" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-[#121212]/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#121212]/60 via-transparent to-transparent" />

          <div className="absolute bottom-10 left-10 md:left-14 z-10 max-w-3xl">
            <Badge className="bg-rose-100 text-rose-900 hover:bg-rose-100 px-3 py-1 font-black text-[10px] tracking-[2px] uppercase border-0 rounded-full">
              À LA UNE
            </Badge>

            {heroArtist ? (
              <Link to={`/artist/${heroArtist.id}`} className="block group cursor-pointer">
                <h1 className="mt-4 text-6xl md:text-7xl lg:text-8xl font-black tracking-tighter text-white drop-shadow-lg leading-[0.9] transition-colors group-hover:text-rose-200">
                  {featuredArtist.name}
                </h1>
                <p className="mt-4 text-xl text-gray-300 font-light tracking-wide group-hover:text-white transition-colors">
                  {featuredArtist.monthlyListeners}
                </p>
              </Link>
            ) : (
              <>
                <h1 className="mt-4 text-6xl md:text-7xl lg:text-8xl font-black tracking-tighter text-white drop-shadow-lg leading-[0.9]">
                  {featuredArtist.name}
                </h1>
                <p className="mt-4 text-xl text-gray-300 font-light tracking-wide">
                  {featuredArtist.monthlyListeners}
                </p>
              </>
            )}

            <div className="mt-8 flex items-center gap-3 flex-wrap">
              <Button
                className="rounded-full px-8 h-12 bg-rose-500 hover:bg-rose-600 text-white text-sm font-bold tracking-wider uppercase shadow-2xl transition-transform hover:scale-105"
                onClick={() => {
                  if (heroArtist) {
                    const artistTracks = getArtistTracks(heroArtist.id);
                    if (artistTracks.length) playTrack(artistTracks[0], artistTracks);
                  }
                }}
              >
                <Play size={16} fill="currentColor" className="mr-2" />
                Écouter maintenant
              </Button>

              {heroArtist && (
                <Button
                  onClick={() => {
                    if (!user) { navigate("/login"); return; }
                    toggleSubscribe(heroArtist.id);
                  }}
                  className={`rounded-full px-6 h-12 text-sm font-bold tracking-wider uppercase shadow-2xl transition-all hover:scale-105 ${
                    isSubscribed
                      ? "bg-white text-rose-600 hover:bg-rose-50"
                      : "bg-transparent border-2 border-white text-white hover:bg-white hover:text-rose-600"
                  }`}
                  title={!user ? "Sign in to subscribe" : undefined}
                >
                  {isSubscribed ? (
                    <>
                      <Check size={16} className="mr-2" />
                      Abonné
                    </>
                  ) : (
                    <>
                      <Heart size={16} className="mr-2" />
                      {user ? "S'abonner" : "Se connecter pour s'abonner"}
                    </>
                  )}
                </Button>
              )}

              {heroArtist && (
                <Link to={`/artist/${heroArtist.id}`}>
                  <Button
                    variant="ghost"
                    className="rounded-full px-6 h-12 text-sm font-bold tracking-wider uppercase text-white hover:bg-white/10 hover:text-white"
                  >
                    Voir le profil
                    <ArrowRight size={16} className="ml-2" />
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Trending Artists */}
      <section className="bg-[#F6F3F3]">
        <div className="max-w-[1280px] mx-auto px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <Badge className="bg-rose-100 text-rose-900 hover:bg-rose-100 px-3 py-1 font-black text-[10px] tracking-[2px] uppercase border-0 rounded-full">
                CURATION
              </Badge>
              <h2 className="mt-1 font-black text-4xl text-[#1B1B1C]" style={{ letterSpacing: -1.8 }}>
                Trending Artists
              </h2>
            </div>
            <Button variant="ghost" className="text-rose-600 text-sm font-medium gap-1 hover:bg-rose-50">
              View Gallery <ArrowRight size={14} />
            </Button>
          </div>

          <div className="flex gap-6 overflow-x-auto pb-4" style={{ scrollbarWidth: "none" }}>
            {trendingArtists.map((artist) => (
              <Link to={`/artist/${artist.id}`} key={artist.id} className="flex-shrink-0 group cursor-pointer">
                <div className="relative w-[256px] h-[256px] rounded-2xl overflow-hidden bg-black flex items-center justify-center">
                  {isLoading || !coverUrls[artist.name] ? (
                    <div className="w-full h-full bg-gray-300 animate-pulse rounded-2xl" />
                  ) : (
                    <img
                      src={coverUrls[artist.name]}
                      alt={artist.name}
                      loading="lazy"
                      className="w-full h-full object-cover rounded-2xl transition-transform group-hover:scale-[1.05]"
                      onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_IMAGE; }}
                    />
                  )}
                  {/* Play button on hover */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                    <Button
                      size="icon"
                      className="w-12 h-12 rounded-full bg-white/90 hover:bg-white text-[#1B1B1C] opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                      onClick={(e) => {
                        e.preventDefault();
                        const artistTracks = getArtistTracks(artist.id);
                        if (artistTracks.length) playTrack(artistTracks[0], artistTracks);
                      }}
                    >
                      <Play size={20} fill="currentColor" />
                    </Button>
                  </div>
                </div>
                <p className="mt-3 text-[10px] font-bold tracking-[2px] text-[#7F7575] uppercase">{artist.genre}</p>
                <p className="text-xl font-bold text-[#1B1B1C]" style={{ letterSpacing: -0.5 }}>{artist.name}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Discovery & Genres */}
      <section className="max-w-[1280px] mx-auto px-8">
        <div className="flex gap-12">
          <div className="flex-1">
            <Badge className="bg-rose-100 text-rose-900 hover:bg-rose-100 px-3 py-1 font-black text-[10px] tracking-[2px] uppercase border-0 rounded-full">
              EXPLORE
            </Badge>
            <h2 className="mt-1 font-black text-4xl text-[#1B1B1C]" style={{ letterSpacing: -1.8 }}>
              Discovery
            </h2>
            <p className="mt-4 max-w-md text-base leading-[26px] text-[#4D4545]">
              Explore a curated selection of artists across genres. From ambient soundscapes to experimental beats, find your next obsession.
            </p>
            <div className="flex flex-wrap gap-3 mt-6">
              {genres.map((genre, i) => (
                <Button
                  key={genre}
                  className={`rounded-full text-sm font-medium transition-all hover:scale-105 ${
                    activeGenre === i
                      ? "bg-rose-500 hover:bg-rose-600 text-white"
                      : "bg-rose-50 text-rose-800 hover:bg-rose-100"
                  }`}
                  onClick={() => setActiveGenre(i)}
                >
                  {genre}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex gap-4">
            {discoveryArtists.map((artist) => (
              <Link to={`/artist/${artist.id}`} key={artist.id} className="relative w-[200px] h-[280px] overflow-hidden rounded-4xl cursor-pointer group">
                {isLoading || !coverUrls[artist.name] ? (
                  <div className="absolute inset-0 w-full h-full bg-gray-300 animate-pulse rounded-4xl" />
                ) : (
                  <img
                    src={coverUrls[artist.name]}
                    alt={artist.name}
                    className="absolute inset-0 w-full h-full object-cover transition-transform group-hover:scale-110"
                    onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_IMAGE; }}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5">
                  <span className="text-[10px] font-bold tracking-[2px] text-rose-100 uppercase">{artist.label}</span>
                  <p className="mt-1 text-xl font-bold text-white" style={{ letterSpacing: -0.5 }}>{artist.name}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Releases */}
      <section className="bg-[#F0EDED] py-16">
        <div className="max-w-[1280px] mx-auto px-8">
          <div className="text-center mb-12">
            <Badge className="bg-rose-100 text-rose-900 hover:bg-rose-100 px-3 py-1 font-black text-[10px] tracking-[2px] uppercase border-0 rounded-full">
              LATEST RELEASES
            </Badge>
            <h2 className="mt-2 font-black text-4xl text-[#1B1B1C]" style={{ letterSpacing: -1.8 }}>
              Latest Releases
            </h2>
            <p className="mt-3 text-base text-[#4D4545] leading-[26px]">Fresh drops from the vault.</p>
          </div>

          <div className="grid grid-cols-4 gap-6">
            {latestReleases.map(({ track, artistName, album }) => (
              <Card
                key={track.id}
                className="bg-white rounded-3xl border-0 shadow-sm hover:scale-[1.03] transition-transform cursor-pointer overflow-hidden group"
                onClick={() => playTrack(track, tracks)}
              >
                <CardContent className="p-4">
                  <div className="relative">
                    {isLoading || !coverUrls[`${artistName} ${album}`] ? (
                      <div className="w-full aspect-square bg-gray-200 animate-pulse rounded-[32px]" />
                    ) : (
                      <img
                        src={coverUrls[`${artistName} ${album}`]}
                        alt={album}
                        loading="lazy"
                        className="w-full aspect-square object-cover rounded-md shadow-lg"
                        onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_IMAGE; }}
                      />
                    )}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors rounded-md flex items-center justify-center">
                      <Button
                        size="icon"
                        className="w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#1B1B1C] opacity-0 group-hover:opacity-100 transition-opacity shadow"
                      >
                        <Play size={18} fill="currentColor" />
                      </Button>
                    </div>
                  </div>
                  <p className="mt-4 text-base font-bold text-[#1B1B1C]">{artistName}</p>
                  <p className="mt-1 text-sm text-[#4D4545]">{album}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Suggested for You */}
      <section className="max-w-[1280px] mx-auto px-8">
        <h2 className="font-black text-[30px] text-[#1B1B1C]" style={{ letterSpacing: -0.9 }}>
          Suggested for You
        </h2>
        <div className="flex gap-4 mt-8">
          {suggestedArtistsList.map((artist) => (
            <div
              key={artist.id}
              className="flex items-center gap-4 flex-1 px-5 py-3 bg-white shadow-sm rounded-3xl hover:scale-[1.02] transition-all cursor-pointer"
            >
              <Link to={`/artist/${artist.id}`}>
                {isLoading || !coverUrls[artist.name] ? (
                  <div className="w-14 h-14 rounded-full bg-gray-300 animate-pulse" />
                ) : (
                  <Avatar className="w-14 h-14">
                    <AvatarImage src={coverUrls[artist.name]} onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_IMAGE; }} />
                    <AvatarFallback className="bg-[#FDF2F2] text-[#A43073]">{artist.name[0]}</AvatarFallback>
                  </Avatar>
                )}
              </Link>
              <Link to={`/artist/${artist.id}`} className="flex-1 min-w-0">
                <p className="text-base font-semibold text-[#1B1B1C]">{artist.name}</p>
                <p className="text-xs text-[#4D4545]">{artist.genre}</p>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                className={`w-8 h-8 rounded-full flex-shrink-0 ${
                  followed.has(artist.id)
                    ? "bg-rose-500 text-white hover:bg-rose-600"
                    : "bg-white border border-rose-200 hover:bg-rose-50 text-rose-400"
                }`}
                onClick={() => toggleFollow(artist.id)}
              >
                <Plus size={16} className={followed.has(artist.id) ? "rotate-45" : ""} />
              </Button>
            </div>
          ))}
        </div>
      </section>

      <footer className="py-12 text-center border-t">
        <p className="text-xs text-[#7F7575]">© 2026 Hira Sonic Atelier. All rights reserved.</p>
      </footer>

      <MiniPlayer />
    </div>
  );
};

export default Index;
