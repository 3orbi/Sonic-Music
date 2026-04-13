import { Link, useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import MiniPlayer from "../components/MiniPlayer";
import { usePlayer } from "@/contexts/PlayerContext";
import { useAuth } from "@/contexts/AuthContext";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { Lock } from "lucide-react";
import { artists, getArtist, getArtistTracks } from "@/data/musicData";
import type { Track } from "@/data/musicData";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Play, Pause, Calendar, CheckCircle, ArrowRight } from "lucide-react";
import { useState, useEffect } from "react";
import SafeImage from "@/components/SafeImage";

const HERO_FALLBACK_BANNER = "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=1400&auto=format&fit=crop";
const HERO_FALLBACK_AVATAR = "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=600&auto=format&fit=crop";

// Dictionnaire d'avatars — URLs CDN directes Deezer (pas de redirect, fiable à 100%)
const CUSTOM_AVATARS: Record<string, string> = {
  plk: "https://cdn-images.dzcdn.net/images/artist/f57f9dca944e55afdd99802491c49823/500x500-000000-80-0-0.jpg",
  raye: "https://cdn-images.dzcdn.net/images/artist/9e900a735869624b69df52ae1b806c70/500x500-000000-80-0-0.jpg",
  kanye: "https://cdn-images.dzcdn.net/images/artist/bb76c2ee3b068726ab4c37b0aabdb57a/500x500-000000-80-0-0.jpg",
  drake: "https://cdn-images.dzcdn.net/images/artist/5d2fa7f140a6bdc2c864c3465a61fc71/500x500-000000-80-0-0.jpg",
  kendrick: "https://cdn-images.dzcdn.net/images/artist/be0a7c550567f4af0ed202d7235b74d6/500x500-000000-80-0-0.jpg",
  weeknd: "https://cdn-images.dzcdn.net/images/artist/581693b4724a7fcfa754455101e13a44/500x500-000000-80-0-0.jpg",
  daftpunk: "https://cdn-images.dzcdn.net/images/artist/638e69b9caaf9f9f3f8826febea7b543/500x500-000000-80-0-0.jpg",
  pnl: "https://cdn-images.dzcdn.net/images/artist/9277fdce45b79945918c24f69cb6e8e3/500x500-000000-80-0-0.jpg",
  stromae: "https://cdn-images.dzcdn.net/images/artist/3634186855460543a9476870a912a31a/500x500-000000-80-0-0.jpg",
  rihanna: "https://cdn-images.dzcdn.net/images/artist/b78cdc205fae2641b89208e78b30e1b3/500x500-000000-80-0-0.jpg",
  jcole: "https://cdn-images.dzcdn.net/images/artist/dc8d97f19855c8ea3f15ee6db784198e/500x500-000000-80-0-0.jpg",
  kaytranada: "https://cdn-images.dzcdn.net/images/artist/419700a883e298d30cfbada1fabda5a1/500x500-000000-80-0-0.jpg",
  josman: "https://cdn-images.dzcdn.net/images/artist/ff1d10a80133bc93ac3bd2d8281d447a/500x500-000000-80-0-0.jpg",
  naika: "https://cdn-images.dzcdn.net/images/artist/cf687a228a7f86bf47aac95d40a34d23/500x500-000000-80-0-0.jpg",
  tellier: "https://cdn-images.dzcdn.net/images/artist/8f114f78029cb767bc868f64b55a0d01/500x500-000000-80-0-0.jpg",
  tyler: "https://cdn-images.dzcdn.net/images/artist/5eceecd683beab6dd901a7931294a121/500x500-000000-80-0-0.jpg",
  sza: "https://cdn-images.dzcdn.net/images/artist/8ced041da2bed70d5715f0860956169b/500x500-000000-80-0-0.jpg",
  billie: "https://cdn-images.dzcdn.net/images/artist/8eab1a9a644889aabaca1e193e05f984/500x500-000000-80-0-0.jpg",
  travis: "https://cdn-images.dzcdn.net/images/artist/3483a27c5aa4f546de71f38042c95532/500x500-000000-80-0-0.jpg",
  frank: "https://cdn-images.dzcdn.net/images/artist/882155c08dc31d6464d6d580083c968c/500x500-000000-80-0-0.jpg",
  childish: "https://cdn-images.dzcdn.net/images/artist/35ed4d691c7601ffaef55e743bc6fcde/500x500-000000-80-0-0.jpg",
  dua: "https://cdn-images.dzcdn.net/images/artist/7375742a46dbebb6efc0ae362e18eb24/500x500-000000-80-0-0.jpg",
  aya: "https://cdn-images.dzcdn.net/images/artist/c8bca3e6aed3da8de8cbe0edd91bc156/500x500-000000-80-0-0.jpg",
  ninho: "https://cdn-images.dzcdn.net/images/artist/7601c5c0e2bd16cb585898316fd0dfec/500x500-000000-80-0-0.jpg",
  arctic: "https://cdn-images.dzcdn.net/images/artist/6c03e4c7c36800897fd468633286db24/500x500-000000-80-0-0.jpg",
  tame: "https://cdn-images.dzcdn.net/images/artist/879015e713cc6ad6ffaeec154c027505/500x500-000000-80-0-0.jpg",
  rosalia: "https://cdn-images.dzcdn.net/images/artist/96636156440182f1e7db3f77d39e6545/500x500-000000-80-0-0.jpg",
  bad: "https://cdn-images.dzcdn.net/images/artist/45aaf836629158d714432ae37e552ee7/500x500-000000-80-0-0.jpg",
  mac: "https://cdn-images.dzcdn.net/images/artist/d868d87e47d0597e6ba36d49eadec848/500x500-000000-80-0-0.jpg",
  burna: "https://cdn-images.dzcdn.net/images/artist/ad15b7f03325752d60db9e4d39c079ae/500x500-000000-80-0-0.jpg",
};

// Cascade Matching — exact → partial (includes) → first result fallback
const smartFind = (results: any[], artistName: string): any | undefined => {
  if (!results?.length) return undefined;
  const lower = artistName.toLowerCase();

  // Étape 1 : Correspondance exacte
  let bestMatch = results.find((r: any) => r.artistName?.toLowerCase() === lower);

  // Étape 2 : Correspondance partielle (featurings: "PLK & Sch", "KAYTRANADA & Aminé")
  if (!bestMatch) {
    bestMatch = results.find((r: any) => r.artistName?.toLowerCase().includes(lower));
  }

  // Étape 3 : Fallback — premier résultat (souvent le top titre de l'artiste)
  if (!bestMatch) {
    bestMatch = results[0];
  }

  return bestMatch;
};

interface HeroResult {
  avatar: string;
  banner: string;
  bannerFromAlbum: boolean;
}

// Safe URL upscale — returns original if format doesn't match
const upscaleArtwork = (url: string | undefined, size: string): string | null => {
  if (!url) return null;
  try {
    return url.replace("100x100bb", size);
  } catch {
    return url;
  }
};

const fetchHeroVisuals = async (artistName: string, deezerImage?: string, artistId?: string): Promise<HeroResult> => {
  // Priorité avatar : 1) Override CDN  2) Deezer  3) iTunes  4) Fallback
  const override = artistId ? CUSTOM_AVATARS[artistId] : undefined;
  let avatar = override || deezerImage || HERO_FALLBACK_AVATAR;
  let banner = HERO_FALLBACK_BANNER;
  let bannerFromAlbum = false;

  try {
    const [musicRes, videoRes] = await Promise.allSettled([
      fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(artistName)}&media=music&limit=15`),
      fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(artistName)}&entity=musicVideo&limit=15`),
    ]);

    let itunesCover: string | null = null;

    // Music search (albums + tracks) — for avatar fallback and potential banner
    if (musicRes.status === "fulfilled") {
      const musicData = await musicRes.value.json();
      const match = smartFind(musicData.results || [], artistName);
      itunesCover = upscaleArtwork(match?.artworkUrl100, "600x600bb");
      // Only use iTunes avatar if no override and no Deezer image
      if (!override && !deezerImage && itunesCover) {
        avatar = itunesCover;
      }
    }

    // Music video thumbnail for banner
    if (videoRes.status === "fulfilled") {
      const videoData = await videoRes.value.json();
      const match = smartFind(videoData.results || [], artistName);
      const videoCover = upscaleArtwork(match?.artworkUrl100, "1200x1200bb");
      if (videoCover) {
        banner = videoCover;
      } else if (itunesCover) {
        banner = itunesCover.replace("600x600bb", "1200x1200bb");
        bannerFromAlbum = true;
      }
    }

    return { avatar, banner, bannerFromAlbum };
  } catch {
    return { avatar, banner, bannerFromAlbum };
  }
};

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1493225457124-a1a2a525f5f2?q=80&w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1508973379184-7517410fb0bc?q=80&w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1542568600-b6aabaa3485f?q=80&w=600&auto=format&fit=crop",
];

const GALLERY_FALLBACKS = [
  "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=1000&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=1000&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?q=80&w=1000&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?q=80&w=1000&auto=format&fit=crop",
];

const fetchArtistGallery = async (artistName: string): Promise<string[]> => {
  try {
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(artistName)}&entity=musicVideo&limit=10`
    );
    const data = await res.json();
    if (data.results && data.results.length > 0) {
      const seen = new Set<string>();
      const urls: string[] = [];
      for (const result of data.results) {
        const url = result.artworkUrl100?.replace("100x100bb", "1000x1000bb");
        if (url && !seen.has(url)) {
          seen.add(url);
          urls.push(url);
          if (urls.length >= 4) break;
        }
      }
      while (urls.length < 4) {
        urls.push(GALLERY_FALLBACKS[urls.length]);
      }
      return urls;
    }
    return [...GALLERY_FALLBACKS];
  } catch {
    return [...GALLERY_FALLBACKS];
  }
};

const fetchExclusiveVisuals = async (artistName: string): Promise<string[]> => {
  try {
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(artistName)}&entity=musicTrack&limit=10`
    );
    const data = await res.json();
    if (data.results && data.results.length > 0) {
      // Deduplicate by artworkUrl to get distinct covers
      const seen = new Set<string>();
      const urls: string[] = [];
      for (const result of data.results) {
        const url = result.artworkUrl100?.replace("100x100bb", "600x600bb");
        if (url && !seen.has(url)) {
          seen.add(url);
          urls.push(url);
          if (urls.length >= 4) break;
        }
      }
      // Pad with fallbacks if not enough distinct results
      while (urls.length < 4) {
        urls.push(FALLBACK_IMAGES[urls.length]);
      }
      return urls;
    }
    return [...FALLBACK_IMAGES];
  } catch {
    return [...FALLBACK_IMAGES];
  }
};

const formatMs = (ms: number): string => {
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
};

const fetchTopTracks = async (artistName: string, artistId: string): Promise<Track[]> => {
  try {
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(artistName)}&entity=song&limit=5`
    );
    const data = await res.json();
    if (data.results && data.results.length > 0) {
      return data.results.map((r: any) => ({
        id: String(r.trackId),
        title: r.trackName,
        artistId,
        artistName: r.artistName,
        album: r.collectionName || "Single",
        albumId: String(r.collectionId || r.trackId),
        duration: formatMs(r.trackTimeMillis || 0),
        durationMs: r.trackTimeMillis || 0,
        cover: r.artworkUrl100?.replace("100x100bb", "600x600bb") || FALLBACK_IMAGES[0],
        audioUrl: r.previewUrl || "",
        genre: r.primaryGenreName || "",
      }));
    }
    return [];
  } catch {
    return [];
  }
};

const liveDates = [
  { month: "DEC", day: "4", city: "MARSEILLE", country: "France", status: "SOLD OUT", available: false },
  { month: "DEC", day: "5", city: "Montpellier", country: "France", status: "TICKETS AVAILABLE", available: true },
  { month: "JAN", day: "6", city: "Nice", country: "France", status: "TICKETS AVAILABLE", available: true },
];

const merch = [
  { name: "Tshirt", price: "35€", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=200&h=200&fit=crop", limited: true },
  { name: "CD", price: "25€", image: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=200&h=200&fit=crop", limited: false },
  { name: "Pack CD+Pull+Tshirt", price: "70€", image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=200&h=200&fit=crop", limited: true },
  { name: "Maillot 'Enna'+CD", price: "50€", image: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=200&h=200&fit=crop", limited: false },
];

const ArtistProfile = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { playTrack, currentTrack, isPlaying, togglePlay, toggleLike, liked } = usePlayer();
  const { isSubscribed, toggleSubscription } = useSubscription();
  const subscribed = isSubscribed(id || "");

  const artist = getArtist(id || "plk") || artists[0];
  const artistTracks = getArtistTracks(artist.id);
  const [heroImages, setHeroImages] = useState<HeroResult>({ avatar: "", banner: "", bannerFromAlbum: false });
  const [isLoadingHero, setIsLoadingHero] = useState(true);
  const [topTracks, setTopTracks] = useState<Track[]>([]);
  const [isLoadingTracks, setIsLoadingTracks] = useState(true);
  const [merchImages, setMerchImages] = useState<string[]>([]);
  const [isLoadingMerch, setIsLoadingMerch] = useState(true);
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [isLoadingGallery, setIsLoadingGallery] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setIsLoadingHero(true);
    setIsLoadingTracks(true);
    setIsLoadingMerch(true);
    setIsLoadingGallery(true);

    fetchHeroVisuals(artist.name, artist.image, artist.id).then((imgs) => {
      if (!cancelled) {
        setHeroImages(imgs);
        setIsLoadingHero(false);
      }
    });

    fetchTopTracks(artist.name, artist.id).then((tracks) => {
      if (!cancelled) {
        setTopTracks(tracks);
        setIsLoadingTracks(false);
      }
    });

    fetchExclusiveVisuals(artist.name).then((urls) => {
      if (!cancelled) {
        setMerchImages(urls);
        setIsLoadingMerch(false);
      }
    });

    fetchArtistGallery(artist.name).then((urls) => {
      if (!cancelled) {
        setGalleryImages(urls);
        setIsLoadingGallery(false);
      }
    });

    return () => { cancelled = true; };
  }, [artist.name]);

  return (
    <div className="bg-[#FCF9F9] min-h-screen pb-24">
      <Navbar />

      {/* Hero Header */}
      <div className="px-8 pt-24">
        <div className="relative w-full h-[614px] rounded-[48px] overflow-hidden mb-16 mx-auto max-w-[1440px]">
          {isLoadingHero ? (
            <div className="absolute inset-0 bg-[#463426]/50 animate-pulse" />
          ) : (
            <SafeImage
              src={heroImages.banner}
              alt={artist.name}
              fallback={HERO_FALLBACK_BANNER}
              className={`absolute inset-0 object-cover w-full h-full ${heroImages.bannerFromAlbum ? "object-top" : ""}`}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#463426]/80 via-transparent to-transparent" />

          <div className="absolute bottom-12 left-12">
            {isLoadingHero ? (
              <div className="w-[176px] h-[176px] rounded-full bg-gray-300 animate-pulse border-8 border-[#FCF9F9] shadow-2xl" />
            ) : (
              <div className="w-[176px] h-[176px] rounded-full border-8 border-[#FCF9F9] shadow-2xl overflow-hidden bg-[#FDF2F2]">
                <SafeImage
                  src={heroImages.avatar}
                  alt={artist.name}
                  fallback={HERO_FALLBACK_AVATAR}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>

          <div className="absolute bottom-16 left-[280px]">
            <Badge className="bg-[#A43073] text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full w-fit mb-4 border-0">
              FEATURED ARTIST
            </Badge>
            <h1 className="text-white text-7xl font-semibold tracking-tight mb-2">
              {artist.name}
            </h1>
            <p className="text-[#FCF9F9] text-base">{artist.monthlyListeners} auditeurs mensuels</p>
          </div>

          <div className="absolute bottom-12 right-12 flex gap-4">
            <Button
              className="bg-[#545F73] hover:bg-[#545F73]/90 text-white rounded-full px-8 py-7 font-bold flex items-center gap-2"
              onClick={() => {
                if (!user) { navigate("/login"); return; }
                toggleSubscription(artist.id);
              }}
            >
              {user ? (subscribed ? "Abonné" : "S'abonner") : "Se connecter"}
              {subscribed && <CheckCircle size={16} className="text-white" />}
            </Button>
            <Button
              className="bg-[#A43073]/80 hover:bg-[#A43073] text-white rounded-full px-10 py-7 font-bold flex items-center gap-2"
              onClick={() => {
                const tracks = topTracks.length > 0 ? topTracks : artistTracks;
                if (tracks.length > 0) playTrack(tracks[0], tracks);
              }}
            >
              <Play size={16} fill="white" /> Buy Now
            </Button>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-[1fr_365px] gap-16 px-11">
        
        {/* Left Column */}
        <div>
          {/* Sonic Artifacts */}
          <div className="mb-16">
            <Badge className="bg-transparent text-[#A43073] hover:bg-transparent px-0 font-black text-[10px] tracking-[2px] uppercase border-0 mb-1">
              LATEST RELEASES
            </Badge>
            <h2 className="text-[#545F73] text-4xl font-bold mb-6">Sonic Artifacts</h2>

            <div className="flex flex-col">
              {isLoadingTracks ? (
                // Skeleton loaders — 5 rows
                Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 bg-[#FDF2F2]/40 rounded-[48px] p-4 mb-3 border border-[#FDF2F2]">
                    <div className="w-6 h-4 bg-[#E5E0E0] animate-pulse rounded" />
                    <div className="w-14 h-14 bg-[#E5E0E0] animate-pulse rounded-md flex-shrink-0" />
                    <div className="flex-1 flex flex-col gap-2">
                      <div className="h-4 w-40 bg-[#E5E0E0] animate-pulse rounded" />
                      <div className="h-3 w-28 bg-[#E5E0E0] animate-pulse rounded" />
                    </div>
                    <div className="h-4 w-10 bg-[#E5E0E0] animate-pulse rounded" />
                  </div>
                ))
              ) : (
                // Use iTunes top tracks if available, otherwise fall back to local data
                (topTracks.length > 0 ? topTracks : artistTracks).map((track, i) => {
                  const displayTracks = topTracks.length > 0 ? topTracks : artistTracks;
                  const isCurrent = currentTrack?.id === track.id;
                  const isTrackLiked = liked.has(track.id);

                  return (
                    <div
                      key={track.id}
                      className="flex justify-between items-center bg-[#FDF2F2]/40 backdrop-blur-sm rounded-[48px] p-4 mb-3 border border-[#FDF2F2] hover:bg-[#FDF2F2] transition-colors cursor-pointer group"
                      onClick={() => playTrack(track, displayTracks)}
                    >
                      <div className="flex items-center gap-4">
                        <span className="text-[#7F7575] font-bold text-sm w-6 text-center">{String(i + 1).padStart(2, "0")}</span>
                        <SafeImage
                          src={track.cover}
                          alt={track.title}
                          fallback={FALLBACK_IMAGES[0]}
                          className="w-14 h-14 rounded-md object-cover flex-shrink-0"
                        />
                        <div className="min-w-0">
                          <span className={`font-bold block truncate ${isCurrent ? "text-[#A43073]" : "text-[#545F73]"}`}>{track.title}</span>
                          <span className="text-xs text-[#7F7575] block truncate">{track.album}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-6 pr-4">
                        <span className="text-[#4D4545] font-medium text-sm">{track.duration}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className={`w-8 h-8 rounded-full ${isTrackLiked ? "text-[#A43073]" : "text-[#7F7575] hover:text-[#A43073]"}`}
                          onClick={(e) => { e.stopPropagation(); toggleLike(track.id); }}
                        >
                          <Heart size={16} fill={isTrackLiked ? "currentColor" : "none"} />
                        </Button>
                        <Button
                          size="icon"
                          className={`w-10 h-10 rounded-full ${isCurrent && isPlaying ? "bg-[#A43073]" : "bg-[#545F73]"} text-white opacity-0 group-hover:opacity-100 transition-opacity`}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (isCurrent) togglePlay();
                            else playTrack(track, displayTracks);
                          }}
                        >
                          {isCurrent && isPlaying ? <Pause size={14} fill="white" /> : <Play size={14} fill="white" />}
                        </Button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
          
          {/* Gallery */}
          <div>
            <Badge className="bg-transparent text-[#A43073] hover:bg-transparent px-0 font-black text-[10px] tracking-[2px] uppercase border-0 mb-1">
              GALLERY
            </Badge>
            <h2 className="text-[#545F73] text-4xl font-bold mb-6">Visuals</h2>
            {subscribed ? (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {galleryImages.map((url, i) => (
                    <div key={i} className={`${i === 0 || i === 3 ? "col-span-2" : ""} h-[200px] rounded-[24px] overflow-hidden`}>
                      {isLoadingGallery || !url ? (
                        <div className="w-full h-full bg-[#E5E0E0] animate-pulse rounded-[24px]" />
                      ) : (
                        <SafeImage src={url} alt={`Gallery ${i + 1}`} fallback={GALLERY_FALLBACKS[i]} className="w-full h-full object-cover rounded-[24px]" />
                      )}
                    </div>
                  ))}
                </div>
                <Link to={`/artist/${artist.id}/visuals`} className="mt-4 block">
                  <Button className="rounded-full px-6 h-10 bg-[#545F73] hover:bg-[#545F73]/90 text-white text-xs font-bold uppercase tracking-wider shadow-md transition-transform hover:scale-105 gap-2">
                    Voir toutes les photos <ArrowRight size={14} />
                  </Button>
                </Link>
              </>
            ) : (
              <div className="relative rounded-[24px] overflow-hidden">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 blur-sm opacity-50">
                  {GALLERY_FALLBACKS.slice(0, 3).map((url, i) => (
                    <div key={i} className={`${i === 0 ? "col-span-2" : ""} h-[200px] rounded-[24px] overflow-hidden`}>
                      <img src={url} alt="" className="w-full h-full object-cover rounded-[24px]" />
                    </div>
                  ))}
                </div>
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#FCF9F9]/60 rounded-[24px]">
                  <Lock size={32} className="text-[#A43073] mb-3" />
                  <p className="text-[#545F73] font-bold text-lg mb-1">Contenu exclusif</p>
                  <p className="text-[#7F7575] text-sm mb-4">Abonnez-vous pour voir les visuels</p>
                  <Button
                    onClick={() => { if (!user) { navigate("/login"); return; } toggleSubscription(artist.id); }}
                    className="rounded-full px-6 h-10 bg-[#A43073] hover:bg-[#7C1F56] text-white text-xs font-bold uppercase tracking-wider"
                  >
                    S'abonner
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div>
          {/* Live Dates */}
          <div className="bg-[#F6F3F3] rounded-[32px] p-8 mb-16">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Calendar size={20} className="text-[#A43073]" />
                <h3 className="text-2xl font-bold text-[#545F73]">Live Dates</h3>
              </div>
              <Link to={`/artist/${artist.id}/concerts`}>
                <Button variant="ghost" size="sm" className="text-[#A43073] hover:bg-[#FDF2F2] rounded-full text-xs font-bold uppercase tracking-wider gap-1">
                  All dates <ArrowRight size={14} />
                </Button>
              </Link>
            </div>

            <div className="flex flex-col">
              {liveDates.map((date, i) => (
                <Link
                  to={`/artist/${artist.id}/concerts`}
                  key={i}
                  className={`flex gap-4 py-5 hover:bg-white/50 -mx-2 px-2 rounded-xl transition-colors ${i !== liveDates.length - 1 ? 'border-b border-gray-200/50' : ''}`}
                >
                  <div className="w-[60px] h-[60px] bg-[#FCF9F9] rounded-full flex flex-col items-center justify-center flex-shrink-0 shadow-sm">
                    <span className="text-[10px] font-bold text-[#A43073] uppercase leading-tight">{date.month}</span>
                    <span className="text-xl font-bold text-[#545F73] leading-tight">{date.day}</span>
                  </div>
                  <div className="flex flex-col justify-center">
                    <p className="text-sm font-bold text-[#545F73]">{date.city}</p>
                    <p className="text-xs text-[#7F7575] font-medium">{date.country}</p>
                    <span className={`text-[9px] uppercase font-bold mt-1 tracking-wider ${date.available ? "text-[#A43073]" : "text-[#7F7575]"}`}>
                      {date.status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Exclusives */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-[#545F73]">Exclusives</h3>
              {subscribed && (
                <Link to={`/artist/${artist.id}/merch`}>
                  <Button variant="ghost" size="sm" className="text-[#A43073] hover:bg-[#FDF2F2] rounded-full text-xs font-bold uppercase tracking-wider gap-1">
                    Voir tout <ArrowRight size={14} />
                  </Button>
                </Link>
              )}
            </div>
            {subscribed ? (
              <>
                <div className="grid grid-cols-2 gap-4">
                  {merch.map((item, i) => (
                    <Link to={`/artist/${artist.id}/merch`} key={item.name} className="flex flex-col mb-2 group">
                      <div className="bg-[#F0EDED] rounded-[16px] h-[175px] mb-3 overflow-hidden relative">
                        {isLoadingMerch || !merchImages[i] ? (
                          <div className="w-full h-full bg-[#E5E0E0] animate-pulse rounded-[16px]" />
                        ) : (
                          <SafeImage
                            src={merchImages[i]}
                            alt={item.name}
                            fallback={FALLBACK_IMAGES[i]}
                            className="w-full h-full object-cover rounded-[16px] transition-transform group-hover:scale-105"
                          />
                        )}
                        {item.limited && (
                          <span className="absolute top-2 right-2 bg-[#545F73] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full">
                            Limité
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-bold text-[#545F73] leading-tight truncate group-hover:text-[#A43073] transition-colors">{item.name}</p>
                      <p className="text-sm font-bold text-[#4D4545]">{item.price}</p>
                    </Link>
                  ))}
                </div>
                <Link to={`/artist/${artist.id}/merch`} className="block">
                  <Button variant="outline" className="w-full mt-6 rounded-[32px] py-6 text-sm font-bold text-[#545F73] border-[#F0EDED] hover:bg-[#F6F3F3]">
                    Voir tout le merch
                  </Button>
                </Link>
              </>
            ) : (
              <div className="relative rounded-[24px] overflow-hidden">
                <div className="grid grid-cols-2 gap-4 blur-sm opacity-50">
                  {merch.slice(0, 2).map((item) => (
                    <div key={item.name} className="bg-[#F0EDED] rounded-[16px] h-[175px]">
                      <img src={item.image} alt="" className="w-full h-full object-cover rounded-[16px]" />
                    </div>
                  ))}
                </div>
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#FCF9F9]/60 rounded-[24px]">
                  <Lock size={32} className="text-[#A43073] mb-3" />
                  <p className="text-[#545F73] font-bold text-lg mb-1">Merch exclusif</p>
                  <p className="text-[#7F7575] text-sm mb-4">Abonnez-vous pour accéder à la boutique</p>
                  <Button
                    onClick={() => { if (!user) { navigate("/login"); return; } toggleSubscription(artist.id); }}
                    className="rounded-full px-6 h-10 bg-[#A43073] hover:bg-[#7C1F56] text-white text-xs font-bold uppercase tracking-wider"
                  >
                    S'abonner
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
        
      </div>

      <footer className="py-12 mt-16 text-center border-t border-gray-100">
        <p className="text-xs text-[#7F7575] font-medium">© 2026 Hira Sonic Atelier. All rights reserved.</p>
      </footer>

      <MiniPlayer />
    </div>
  );
};

export default ArtistProfile;
