import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { artists, getArtist } from "@/data/musicData";
import { useAuth } from "@/contexts/AuthContext";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ArrowLeft, ShoppingBag, Truck, Shield, Sparkles, Plus, Lock } from "lucide-react";

const HERO_FALLBACK_BANNER = "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=1400&auto=format&fit=crop";
const HERO_FALLBACK_AVATAR = "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=600&auto=format&fit=crop";
const ITEM_FALLBACKS = [
  "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&h=800&fit=crop",
  "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&h=800&fit=crop",
  "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=800&h=800&fit=crop",
  "https://images.unsplash.com/photo-1542272604-787c3835535d?w=800&h=800&fit=crop",
  "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=800&h=800&fit=crop",
  "https://images.unsplash.com/photo-1493225457124-a1a2a525f5f2?w=800&h=800&fit=crop",
  "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=800&h=800&fit=crop",
  "https://images.unsplash.com/photo-1508973379184-7517410fb0bc?w=800&h=800&fit=crop",
];

interface HeroResult {
  avatar: string;
  banner: string;
}

const findStrictMatch = (results: any[], artistName: string) => {
  const lower = artistName.toLowerCase();
  return (
    results.find((r) => r.artistName?.toLowerCase() === lower) ||
    results.find((r) => r.artistName?.toLowerCase().includes(lower))
  );
};

const fetchHeroVisuals = async (artistName: string): Promise<HeroResult> => {
  const fallback: HeroResult = { avatar: HERO_FALLBACK_AVATAR, banner: HERO_FALLBACK_BANNER };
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

const fetchMerchVisuals = async (artistName: string, count: number): Promise<string[]> => {
  try {
    const [trackRes, albumRes] = await Promise.allSettled([
      fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(artistName)}&entity=musicTrack&limit=20`),
      fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(artistName)}&entity=album&limit=20`),
    ]);

    const seen = new Set<string>();
    const urls: string[] = [];

    const collect = (data: any) => {
      for (const r of data.results || []) {
        const url = r.artworkUrl100?.replace("100x100bb", "1000x1000bb");
        if (url && !seen.has(url)) {
          seen.add(url);
          urls.push(url);
          if (urls.length >= count) return;
        }
      }
    };

    if (trackRes.status === "fulfilled") collect(await trackRes.value.json());
    if (urls.length < count && albumRes.status === "fulfilled") collect(await albumRes.value.json());

    while (urls.length < count) {
      urls.push(ITEM_FALLBACKS[urls.length % ITEM_FALLBACKS.length]);
    }
    return urls;
  } catch {
    return Array.from({ length: count }, (_, i) => ITEM_FALLBACKS[i % ITEM_FALLBACKS.length]);
  }
};

type Category = "all" | "apparel" | "vinyl" | "accessories" | "limited";

interface MerchItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  limited: boolean;
  sizes?: string[];
}

// Catalogue template — same across artists, images differ via iTunes fetch
const MERCH_TEMPLATE: MerchItem[] = [
  { id: "m1", name: "Tour T-Shirt 2026", description: "Heavyweight cotton — oversized fit", price: 45, category: "apparel", limited: false, sizes: ["S", "M", "L", "XL"] },
  { id: "m2", name: "Vinyl LP — Deluxe Edition", description: "180g gatefold pressing, signed insert", price: 65, category: "vinyl", limited: true },
  { id: "m3", name: "Black Hoodie", description: "Embroidered logo, brushed fleece interior", price: 95, category: "apparel", limited: false, sizes: ["S", "M", "L", "XL"] },
  { id: "m4", name: "Cap — Tour Edition", description: "6-panel unstructured, adjustable strap", price: 35, category: "accessories", limited: false },
  { id: "m5", name: "Bundle — Vinyl + Tee + Tote", description: "Limited bundle with exclusive artwork", price: 120, category: "limited", limited: true },
  { id: "m6", name: "CD Album — Signed", description: "Hand-signed by the artist, numbered 1/500", price: 55, category: "limited", limited: true },
  { id: "m7", name: "Tote Bag", description: "Heavy canvas with screen-printed artwork", price: 25, category: "accessories", limited: false },
  { id: "m8", name: "Poster Set (3)", description: "A2 matte prints, tour dates on reverse", price: 30, category: "accessories", limited: false },
  { id: "m9", name: "Varsity Jacket", description: "Wool body, leather sleeves, chain-stitched patches", price: 280, category: "limited", limited: true, sizes: ["S", "M", "L", "XL"] },
  { id: "m10", name: "Vinyl — Rose Splatter", description: "Limited pressing, 1000 copies worldwide", price: 80, category: "vinyl", limited: true },
  { id: "m11", name: "Crewneck Sweater", description: "Heavyweight loopback cotton", price: 85, category: "apparel", limited: false, sizes: ["S", "M", "L", "XL"] },
  { id: "m12", name: "Enamel Pin Pack", description: "Set of 4 hard enamel pins", price: 20, category: "accessories", limited: false },
];

const categories: { id: Category; label: string }[] = [
  { id: "all", label: "All" },
  { id: "apparel", label: "Apparel" },
  { id: "vinyl", label: "Vinyl" },
  { id: "accessories", label: "Accessories" },
  { id: "limited", label: "Limited Drops" },
];

const ArtistMerch = () => {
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
          <h1 className="text-2xl font-black text-[#545F73] mb-2">Boutique réservée aux abonnés</h1>
          <p className="text-[#7F7575] mb-6">Abonnez-vous à {artist.name} pour accéder au merch exclusif.</p>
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
  const [hero, setHero] = useState<HeroResult>({ avatar: "", banner: "" });
  const [isLoadingHero, setIsLoadingHero] = useState(true);
  const [merchImages, setMerchImages] = useState<string[]>([]);
  const [isLoadingMerch, setIsLoadingMerch] = useState(true);
  const [activeCategory, setActiveCategory] = useState<Category>("all");
  const [cart, setCart] = useState<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;
    setIsLoadingHero(true);
    setIsLoadingMerch(true);

    fetchHeroVisuals(artist.name).then((h) => {
      if (!cancelled) {
        setHero(h);
        setIsLoadingHero(false);
      }
    });

    fetchMerchVisuals(artist.name, MERCH_TEMPLATE.length).then((urls) => {
      if (!cancelled) {
        setMerchImages(urls);
        setIsLoadingMerch(false);
      }
    });

    return () => { cancelled = true; };
  }, [artist.name]);

  const filteredMerch = useMemo(
    () => (activeCategory === "all" ? MERCH_TEMPLATE : MERCH_TEMPLATE.filter((m) => m.category === activeCategory)),
    [activeCategory]
  );

  const toggleCart = (id: string) => {
    if (!user) { navigate("/login"); return; }
    setCart((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  return (
    <div className="bg-[#FCF9F9] min-h-screen pb-24">
      {/* Hero Header */}
      <div className="px-8 pt-24">
        <div className="relative w-full h-[440px] rounded-[48px] overflow-hidden mb-12 mx-auto max-w-[1440px]">
          {isLoadingHero ? (
            <div className="absolute inset-0 bg-[#463426]/50 animate-pulse" />
          ) : (
            <img
              src={hero.banner}
              alt={artist.name}
              className="absolute inset-0 object-cover w-full h-full"
              onError={(e) => { (e.target as HTMLImageElement).src = HERO_FALLBACK_BANNER; }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#463426]/85 via-[#463426]/30 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#463426]/70 via-transparent to-transparent" />

          <Link to={`/artist/${artist.id}`} className="absolute top-8 left-8 z-10">
            <Button variant="ghost" className="rounded-full bg-white/10 backdrop-blur-md text-white hover:bg-white/20 gap-2 border border-white/20">
              <ArrowLeft size={16} />
              Retour au profil
            </Button>
          </Link>

          <div className="absolute top-8 right-8 z-10">
            <Badge className="bg-white/10 backdrop-blur-md text-white border border-white/20 hover:bg-white/10 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest">
              <ShoppingBag size={14} className="mr-2" />
              {cart.size} in cart
            </Badge>
          </div>

          <div className="absolute bottom-12 left-12 flex items-end gap-6 z-10">
            {isLoadingHero ? (
              <div className="w-[120px] h-[120px] rounded-full bg-gray-300 animate-pulse border-4 border-[#FCF9F9] shadow-2xl" />
            ) : (
              <Avatar className="w-[120px] h-[120px] rounded-full border-4 border-[#FCF9F9] shadow-2xl overflow-hidden">
                <AvatarImage src={hero.avatar} className="object-cover" onError={(e) => { (e.target as HTMLImageElement).src = HERO_FALLBACK_AVATAR; }} />
                <AvatarFallback className="text-3xl font-bold bg-[#FDF2F2] text-[#A43073]">{artist.name[0]}</AvatarFallback>
              </Avatar>
            )}
            <div className="mb-2">
              <Badge className="bg-[#A43073] text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full w-fit mb-3 border-0">
                OFFICIAL MERCH
              </Badge>
              <h1 className="text-white text-6xl font-black tracking-tighter mb-2 drop-shadow-lg">
                {artist.name}
              </h1>
              <p className="text-white/80 text-base font-light tracking-wide">Boutique officielle — Drops exclusifs et éditions limitées</p>
            </div>
          </div>
        </div>
      </div>

      {/* Trust strip */}
      <div className="max-w-[1440px] mx-auto px-11 mb-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-4 bg-[#F6F3F3] rounded-[24px] p-5">
            <div className="w-12 h-12 rounded-full bg-[#FDF2F2] flex items-center justify-center flex-shrink-0">
              <Truck size={20} className="text-[#A43073]" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#545F73]">Free shipping</p>
              <p className="text-xs text-[#7F7575]">On orders over 80€</p>
            </div>
          </div>
          <div className="flex items-center gap-4 bg-[#F6F3F3] rounded-[24px] p-5">
            <div className="w-12 h-12 rounded-full bg-[#FDF2F2] flex items-center justify-center flex-shrink-0">
              <Shield size={20} className="text-[#A43073]" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#545F73]">Official merchandise</p>
              <p className="text-xs text-[#7F7575]">Direct from the artist</p>
            </div>
          </div>
          <div className="flex items-center gap-4 bg-[#F6F3F3] rounded-[24px] p-5">
            <div className="w-12 h-12 rounded-full bg-[#FDF2F2] flex items-center justify-center flex-shrink-0">
              <Sparkles size={20} className="text-[#A43073]" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#545F73]">Limited drops</p>
              <p className="text-xs text-[#7F7575]">Numbered, never restocked</p>
            </div>
          </div>
        </div>
      </div>

      {/* Category filters */}
      <div className="max-w-[1440px] mx-auto px-11 mb-10">
        <div className="flex flex-wrap gap-3">
          {categories.map((cat) => (
            <Button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`rounded-full h-11 px-6 text-sm font-bold uppercase tracking-wider transition-all ${
                activeCategory === cat.id
                  ? "bg-[#A43073] text-white hover:bg-[#A43073]/90"
                  : "bg-white text-[#545F73] hover:bg-[#FDF2F2] border border-[#F0EDED]"
              }`}
            >
              {cat.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Merch grid */}
      <div className="max-w-[1440px] mx-auto px-11">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredMerch.map((item) => {
            const originalIndex = MERCH_TEMPLATE.findIndex((m) => m.id === item.id);
            const inCart = cart.has(item.id);
            return (
              <div
                key={item.id}
                className="group bg-white rounded-[32px] border border-[#F0EDED] overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all"
              >
                <div className="relative aspect-square overflow-hidden bg-[#F6F3F3]">
                  {isLoadingMerch || !merchImages[originalIndex] ? (
                    <div className="w-full h-full bg-[#E5E0E0] animate-pulse" />
                  ) : (
                    <img
                      src={merchImages[originalIndex]}
                      alt={item.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => { (e.target as HTMLImageElement).src = ITEM_FALLBACKS[originalIndex % ITEM_FALLBACKS.length]; }}
                    />
                  )}
                  {item.limited && (
                    <Badge className="absolute top-3 left-3 bg-[#A43073] text-white text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border-0">
                      Limited
                    </Badge>
                  )}
                  <button
                    onClick={() => toggleCart(item.id)}
                    className={`absolute bottom-3 right-3 w-11 h-11 rounded-full flex items-center justify-center shadow-lg transition-all ${
                      inCart
                        ? "bg-[#545F73] text-white scale-105"
                        : "bg-white text-[#545F73] opacity-0 group-hover:opacity-100 hover:scale-105"
                    }`}
                    title={inCart ? "In cart" : "Add to cart"}
                  >
                    {inCart ? <ShoppingBag size={18} /> : <Plus size={20} />}
                  </button>
                </div>
                <div className="p-5">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#A43073]">{item.category}</p>
                  <h3 className="text-base font-bold text-[#545F73] mt-1 leading-tight">{item.name}</h3>
                  <p className="text-xs text-[#7F7575] mt-1 line-clamp-2">{item.description}</p>
                  {item.sizes && (
                    <div className="flex gap-1.5 mt-3">
                      {item.sizes.map((s) => (
                        <span key={s} className="w-7 h-7 rounded-full bg-[#FDF2F2] text-[10px] font-bold text-[#A43073] flex items-center justify-center">
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center justify-between mt-4">
                    <p className="text-2xl font-black text-[#545F73]">{item.price}€</p>
                    <Button
                      onClick={() => toggleCart(item.id)}
                      className={`rounded-full h-9 px-4 text-[11px] font-bold uppercase tracking-wider ${
                        inCart
                          ? "bg-[#FDF2F2] text-[#A43073] hover:bg-[#FDF2F2]"
                          : "bg-[#545F73] hover:bg-[#545F73]/90 text-white"
                      }`}
                    >
                      {inCart ? "Added" : "Add"}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredMerch.length === 0 && (
          <div className="text-center py-20">
            <p className="text-[#7F7575] text-lg">Aucun produit dans cette catégorie</p>
          </div>
        )}
      </div>

      <footer className="py-12 mt-16 text-center border-t border-gray-100">
        <p className="text-xs text-[#7F7575] font-medium">© 2026 Hira Sonic Atelier. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default ArtistMerch;
