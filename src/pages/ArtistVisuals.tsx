import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { artists, getArtist } from "@/data/musicData";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ArrowLeft, Download, Heart, Maximize2 } from "lucide-react";

const HERO_FALLBACK_BANNER = "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=1400&auto=format&fit=crop";
const HERO_FALLBACK_AVATAR = "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=600&auto=format&fit=crop";

const findStrictMatch = (results: any[], artistName: string) => {
  const lower = artistName.toLowerCase();
  return (
    results.find((r: any) => r.artistName?.toLowerCase() === lower) ||
    results.find((r: any) => r.artistName?.toLowerCase().includes(lower))
  );
};

interface Visual {
  id: string;
  url: string;
  title: string;
  type: "album" | "video" | "single";
}

const fetchVisuals = async (artistName: string): Promise<Visual[]> => {
  const visuals: Visual[] = [];
  const seen = new Set<string>();

  try {
    // Fetch music videos (landscape shots)
    const [vidRes, albRes, trackRes] = await Promise.allSettled([
      fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(artistName)}&entity=musicVideo&limit=20`),
      fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(artistName)}&entity=album&limit=15`),
      fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(artistName)}&entity=song&limit=15`),
    ]);

    const lower = artistName.toLowerCase();

    // Music video artworks
    if (vidRes.status === "fulfilled") {
      const data = await vidRes.value.json();
      for (const r of data.results || []) {
        if (!r.artistName?.toLowerCase().includes(lower.split(" ")[0])) continue;
        const url = r.artworkUrl100?.replace("100x100bb", "1200x1200bb");
        if (url && !seen.has(url)) {
          seen.add(url);
          visuals.push({ id: `v-${r.trackId}`, url, title: r.trackName || "Video", type: "video" });
        }
      }
    }

    // Album artworks
    if (albRes.status === "fulfilled") {
      const data = await albRes.value.json();
      for (const r of data.results || []) {
        if (!r.artistName?.toLowerCase().includes(lower.split(" ")[0])) continue;
        const url = r.artworkUrl100?.replace("100x100bb", "1200x1200bb");
        if (url && !seen.has(url)) {
          seen.add(url);
          visuals.push({ id: `a-${r.collectionId}`, url, title: r.collectionName || "Album", type: "album" });
        }
      }
    }

    // Single/track artworks
    if (trackRes.status === "fulfilled") {
      const data = await trackRes.value.json();
      for (const r of data.results || []) {
        if (!r.artistName?.toLowerCase().includes(lower.split(" ")[0])) continue;
        const url = r.artworkUrl100?.replace("100x100bb", "1000x1000bb");
        if (url && !seen.has(url)) {
          seen.add(url);
          visuals.push({ id: `t-${r.trackId}`, url, title: r.trackName || "Single", type: "single" });
        }
      }
    }
  } catch {
    // fallback
  }

  return visuals;
};

const fetchHeroVisuals = async (artistName: string) => {
  const fallback = { avatar: HERO_FALLBACK_AVATAR, banner: HERO_FALLBACK_BANNER };
  try {
    const [albumRes, videoRes] = await Promise.allSettled([
      fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(artistName)}&entity=album&limit=15`),
      fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(artistName)}&entity=musicVideo&limit=15`),
    ]);
    let avatar = HERO_FALLBACK_AVATAR;
    let banner = HERO_FALLBACK_BANNER;
    if (albumRes.status === "fulfilled") {
      const d = await albumRes.value.json();
      const m = findStrictMatch(d.results || [], artistName);
      if (m?.artworkUrl100) avatar = m.artworkUrl100.replace("100x100bb", "600x600bb");
    }
    if (videoRes.status === "fulfilled") {
      const d = await videoRes.value.json();
      const m = findStrictMatch(d.results || [], artistName);
      if (m?.artworkUrl100) banner = m.artworkUrl100.replace("100x100bb", "1200x1200bb");
      else if (avatar !== HERO_FALLBACK_AVATAR) banner = avatar.replace("600x600bb", "1200x1200bb");
    }
    return { avatar, banner };
  } catch {
    return fallback;
  }
};

const typeLabels: Record<Visual["type"], string> = {
  album: "ALBUM COVER",
  video: "MUSIC VIDEO",
  single: "SINGLE",
};

const ArtistVisuals = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isSubscribed, toggleSubscription } = useSubscription();
  const artist = getArtist(id || "plk") || artists[0];
  const subscribed = isSubscribed(artist.id);

  // Gate: redirect if not subscribed
  if (!subscribed) {
    return (
      <div className="bg-[#FCF9F9] min-h-screen flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <Lock size={48} className="text-[#A43073] mx-auto mb-4" />
          <h1 className="text-2xl font-black text-[#545F73] mb-2">Contenu réservé aux abonnés</h1>
          <p className="text-[#7F7575] mb-6">Abonnez-vous à {artist.name} pour accéder aux visuels exclusifs.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              onClick={() => { if (!user) { navigate("/login"); return; } toggleSubscription(artist.id); }}
              className="rounded-full px-8 h-12 bg-[#A43073] hover:bg-[#7C1F56] text-white font-bold text-sm uppercase tracking-wider"
            >
              S'abonner à {artist.name}
            </Button>
            <Link to={`/artist/${artist.id}`}>
              <Button variant="outline" className="rounded-full px-8 h-12 border-[#F0EDED] text-[#545F73] font-bold text-sm uppercase tracking-wider hover:bg-[#F6F3F3]">
                Retour au profil
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }
  const [hero, setHero] = useState({ avatar: "", banner: "" });
  const [visuals, setVisuals] = useState<Visual[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [lightbox, setLightbox] = useState<Visual | null>(null);
  const [filter, setFilter] = useState<"all" | Visual["type"]>("all");

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    Promise.all([fetchHeroVisuals(artist.name), fetchVisuals(artist.name)]).then(([h, v]) => {
      if (!cancelled) {
        setHero(h);
        setVisuals(v);
        setIsLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, [artist.name]);

  const toggleLike = (id: string) => {
    setLiked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const filtered = filter === "all" ? visuals : visuals.filter((v) => v.type === filter);
  const filters: { label: string; value: "all" | Visual["type"] }[] = [
    { label: "All", value: "all" },
    { label: "Albums", value: "album" },
    { label: "Videos", value: "video" },
    { label: "Singles", value: "single" },
  ];

  return (
    <div className="bg-[#FCF9F9] min-h-screen pb-24">
      {/* Hero */}
      <div className="px-4 md:px-8 pt-24">
        <div className="relative w-full h-[360px] md:h-[440px] rounded-[32px] md:rounded-[48px] overflow-hidden mb-12 mx-auto max-w-[1440px]">
          {isLoading ? (
            <div className="absolute inset-0 bg-[#463426]/50 animate-pulse" />
          ) : (
            <img src={hero.banner} alt={artist.name} className="absolute inset-0 object-cover w-full h-full" onError={(e) => { (e.target as HTMLImageElement).src = HERO_FALLBACK_BANNER; }} />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

          <Link to={`/artist/${artist.id}`} className="absolute top-6 left-6 md:top-8 md:left-8 z-10">
            <Button variant="ghost" className="rounded-full bg-white/10 backdrop-blur-md text-white hover:bg-white/20 gap-2 border border-white/20">
              <ArrowLeft size={16} /> Retour au profil
            </Button>
          </Link>

          <div className="absolute bottom-8 left-6 md:bottom-12 md:left-12 flex items-end gap-5 z-10">
            <Avatar className="w-20 h-20 md:w-[100px] md:h-[100px] rounded-full border-4 border-[#FCF9F9] shadow-2xl overflow-hidden">
              <AvatarImage src={hero.avatar} className="object-cover" />
              <AvatarFallback className="text-2xl font-bold bg-[#FDF2F2] text-[#A43073]">{artist.name[0]}</AvatarFallback>
            </Avatar>
            <div className="mb-1">
              <Badge className="bg-[#A43073] text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full w-fit mb-2 border-0">
                EXCLUSIVE VISUALS
              </Badge>
              <h1 className="text-white text-4xl md:text-6xl font-black tracking-tighter drop-shadow-lg">{artist.name}</h1>
              <p className="text-white/70 text-sm mt-1">{visuals.length} photos & artworks exclusifs</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="max-w-[1440px] mx-auto px-4 md:px-11 mb-8">
        <div className="flex flex-wrap gap-3">
          {filters.map((f) => (
            <Button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`rounded-full text-xs font-bold uppercase tracking-wider px-5 h-9 transition-all ${
                filter === f.value
                  ? "bg-[#A43073] text-white hover:bg-[#7C1F56]"
                  : "bg-[#F6F3F3] text-[#545F73] hover:bg-[#F0EDED]"
              }`}
            >
              {f.label}
              {f.value !== "all" && (
                <span className="ml-1.5 text-[10px] opacity-70">
                  ({visuals.filter((v) => f.value === "all" || v.type === f.value).length})
                </span>
              )}
            </Button>
          ))}
        </div>
      </div>

      {/* Gallery Grid */}
      <div className="max-w-[1440px] mx-auto px-4 md:px-11">
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className={`bg-[#E5E0E0] animate-pulse rounded-[24px] ${i % 5 === 0 ? "col-span-2 row-span-2 h-[400px]" : "h-[250px]"}`} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-[#7F7575] text-lg">No visuals found for this category.</p>
          </div>
        ) : (
          <div className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
            {filtered.map((visual, i) => (
              <div
                key={visual.id}
                className="break-inside-avoid group relative rounded-[24px] overflow-hidden cursor-pointer"
                onClick={() => setLightbox(visual)}
              >
                <img
                  src={visual.url}
                  alt={visual.title}
                  loading="lazy"
                  className="w-full object-cover rounded-[24px] transition-transform duration-500 group-hover:scale-105"
                />
                {/* Overlay on hover */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-[24px] flex flex-col justify-end p-5">
                  <Badge className="bg-white/20 backdrop-blur-sm text-white text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full w-fit mb-2 border-0">
                    {typeLabels[visual.type]}
                  </Badge>
                  <p className="text-white font-bold text-sm truncate">{visual.title}</p>
                  <div className="flex items-center gap-2 mt-3">
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleLike(visual.id); }}
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                        liked.has(visual.id) ? "bg-[#A43073] text-white" : "bg-white/20 text-white hover:bg-white/30"
                      }`}
                    >
                      <Heart size={14} fill={liked.has(visual.id) ? "currentColor" : "none"} />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); setLightbox(visual); }}
                      className="w-8 h-8 rounded-full bg-white/20 text-white hover:bg-white/30 flex items-center justify-center transition-colors"
                    >
                      <Maximize2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* View all button */}
      <div className="max-w-[1440px] mx-auto px-4 md:px-11 mt-10 text-center">
        <Link to={`/artist/${artist.id}`}>
          <Button className="rounded-full px-8 h-12 bg-[#545F73] hover:bg-[#545F73]/90 text-white text-sm font-bold uppercase tracking-wider shadow-md transition-transform hover:scale-105">
            <ArrowLeft size={16} className="mr-2" /> Retour au profil
          </Button>
        </Link>
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div className="relative max-w-[90vw] max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
            <img src={lightbox.url} alt={lightbox.title} className="max-w-full max-h-[85vh] object-contain rounded-2xl" />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
              <div>
                <Badge className="bg-white/20 backdrop-blur-sm text-white text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border-0 mb-1">
                  {typeLabels[lightbox.type]}
                </Badge>
                <p className="text-white font-bold text-lg">{lightbox.title}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => toggleLike(lightbox.id)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                    liked.has(lightbox.id) ? "bg-[#A43073] text-white" : "bg-white/20 text-white hover:bg-white/30"
                  }`}
                >
                  <Heart size={18} fill={liked.has(lightbox.id) ? "currentColor" : "none"} />
                </button>
              </div>
            </div>
            <button
              onClick={() => setLightbox(null)}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 text-white hover:bg-white/30 flex items-center justify-center text-xl font-bold"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <footer className="py-12 mt-16 text-center border-t border-[#F0EDED]">
        <p className="text-xs text-[#7F7575] font-medium">© 2026 Hira Sonic Atelier. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default ArtistVisuals;
