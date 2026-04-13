import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { artists, getArtist } from "@/data/musicData";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ArrowLeft, Calendar, MapPin, Ticket, Clock, Users } from "lucide-react";

const HERO_FALLBACK_BANNER = "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=1400&auto=format&fit=crop";
const HERO_FALLBACK_AVATAR = "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=600&auto=format&fit=crop";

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

interface Concert {
  month: string;
  day: string;
  year: string;
  weekday: string;
  city: string;
  country: string;
  venue: string;
  capacity: string;
  doorsAt: string;
  priceFrom: string;
  status: "SOLD OUT" | "FEW LEFT" | "AVAILABLE" | "ON SALE SOON";
  ticketsLeft: number;
}

// Deterministic pseudo-random concert list seeded by artist id so each artist has their own tour
const generateConcerts = (artistId: string): Concert[] => {
  const tourCities = [
    { city: "Paris", country: "France", venue: "Accor Arena", capacity: "20,300" },
    { city: "Marseille", country: "France", venue: "Le Dôme", capacity: "8,500" },
    { city: "Lyon", country: "France", venue: "LDLC Arena", capacity: "16,000" },
    { city: "Brussels", country: "Belgium", venue: "Forest National", capacity: "8,000" },
    { city: "Amsterdam", country: "Netherlands", venue: "Ziggo Dome", capacity: "17,000" },
    { city: "London", country: "United Kingdom", venue: "O2 Arena", capacity: "20,000" },
    { city: "Berlin", country: "Germany", venue: "Mercedes-Benz Arena", capacity: "17,000" },
    { city: "Milan", country: "Italy", venue: "Mediolanum Forum", capacity: "12,700" },
    { city: "Madrid", country: "Spain", venue: "WiZink Center", capacity: "15,500" },
    { city: "Geneva", country: "Switzerland", venue: "Arena", capacity: "9,500" },
    { city: "Luxembourg", country: "Luxembourg", venue: "Rockhal", capacity: "6,500" },
    { city: "Nice", country: "France", venue: "Palais Nikaïa", capacity: "9,000" },
  ];

  const months = ["APR", "MAY", "JUN", "JUL", "SEP", "OCT", "NOV", "DEC"];
  const weekdays = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

  // Simple string hash for deterministic seed
  const hash = (s: string) => s.split("").reduce((a, c) => ((a << 5) - a + c.charCodeAt(0)) | 0, 0);
  const seed = Math.abs(hash(artistId));
  const rand = (offset: number) => ((seed * 9301 + offset * 49297) % 233280) / 233280;

  return tourCities.slice(0, 9).map((c, i) => {
    const r1 = rand(i);
    const r2 = rand(i + 100);
    const statusRoll = rand(i + 200);
    const status: Concert["status"] =
      statusRoll < 0.2 ? "SOLD OUT" : statusRoll < 0.4 ? "FEW LEFT" : statusRoll < 0.9 ? "AVAILABLE" : "ON SALE SOON";
    return {
      month: months[Math.floor(r1 * months.length)],
      day: String(Math.floor(r2 * 28) + 1).padStart(2, "0"),
      year: "2026",
      weekday: weekdays[Math.floor(rand(i + 300) * weekdays.length)],
      city: c.city,
      country: c.country,
      venue: c.venue,
      capacity: c.capacity,
      doorsAt: `${18 + Math.floor(rand(i + 400) * 4)}:00`,
      priceFrom: `${35 + Math.floor(rand(i + 500) * 85)}€`,
      status,
      ticketsLeft: status === "SOLD OUT" ? 0 : status === "FEW LEFT" ? Math.floor(rand(i + 600) * 50) + 5 : Math.floor(rand(i + 600) * 800) + 200,
    };
  });
};

const statusStyles: Record<Concert["status"], string> = {
  "SOLD OUT": "bg-[#7F7575] text-white",
  "FEW LEFT": "bg-[#A43073] text-white",
  "AVAILABLE": "bg-[#545F73] text-white",
  "ON SALE SOON": "bg-[#FDF2F2] text-[#A43073]",
};

const ArtistConcerts = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const artist = getArtist(id || "plk") || artists[0];
  const [hero, setHero] = useState<HeroResult>({ avatar: "", banner: "" });
  const [isLoading, setIsLoading] = useState(true);

  const concerts = generateConcerts(artist.id);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    fetchHeroVisuals(artist.name).then((h) => {
      if (!cancelled) {
        setHero(h);
        setIsLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, [artist.name]);

  return (
    <div className="bg-[#FCF9F9] min-h-screen pb-24">
      {/* Hero Header */}
      <div className="px-8 pt-24">
        <div className="relative w-full h-[440px] rounded-[48px] overflow-hidden mb-12 mx-auto max-w-[1440px]">
          {isLoading ? (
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

          <div className="absolute bottom-12 left-12 flex items-end gap-6 z-10">
            {isLoading ? (
              <div className="w-[120px] h-[120px] rounded-full bg-gray-300 animate-pulse border-4 border-[#FCF9F9] shadow-2xl" />
            ) : (
              <Avatar className="w-[120px] h-[120px] rounded-full border-4 border-[#FCF9F9] shadow-2xl overflow-hidden">
                <AvatarImage src={hero.avatar} className="object-cover" onError={(e) => { (e.target as HTMLImageElement).src = HERO_FALLBACK_AVATAR; }} />
                <AvatarFallback className="text-3xl font-bold bg-[#FDF2F2] text-[#A43073]">{artist.name[0]}</AvatarFallback>
              </Avatar>
            )}
            <div className="mb-2">
              <Badge className="bg-[#A43073] text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full w-fit mb-3 border-0">
                WORLD TOUR 2026
              </Badge>
              <h1 className="text-white text-6xl font-black tracking-tighter mb-2 drop-shadow-lg">
                {artist.name}
              </h1>
              <p className="text-white/80 text-base font-light tracking-wide">Live Dates — {concerts.length} shows across Europe</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div className="max-w-[1440px] mx-auto px-11 mb-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="bg-[#F6F3F3] rounded-[24px] p-6">
            <Calendar size={20} className="text-[#A43073] mb-3" />
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#7F7575]">Total shows</p>
            <p className="text-3xl font-black text-[#545F73] mt-1">{concerts.length}</p>
          </div>
          <div className="bg-[#F6F3F3] rounded-[24px] p-6">
            <MapPin size={20} className="text-[#A43073] mb-3" />
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#7F7575]">Countries</p>
            <p className="text-3xl font-black text-[#545F73] mt-1">{new Set(concerts.map((c) => c.country)).size}</p>
          </div>
          <div className="bg-[#F6F3F3] rounded-[24px] p-6">
            <Users size={20} className="text-[#A43073] mb-3" />
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#7F7575]">Sold out</p>
            <p className="text-3xl font-black text-[#545F73] mt-1">{concerts.filter((c) => c.status === "SOLD OUT").length}</p>
          </div>
          <div className="bg-[#F6F3F3] rounded-[24px] p-6">
            <Ticket size={20} className="text-[#A43073] mb-3" />
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#7F7575]">From</p>
            <p className="text-3xl font-black text-[#545F73] mt-1">
              {Math.min(...concerts.map((c) => parseInt(c.priceFrom)))}€
            </p>
          </div>
        </div>
      </div>

      {/* Concert list */}
      <div className="max-w-[1440px] mx-auto px-11">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Badge className="bg-transparent text-[#A43073] hover:bg-transparent px-0 font-black text-[10px] tracking-[2px] uppercase border-0 mb-1">
              UPCOMING
            </Badge>
            <h2 className="text-[#545F73] text-4xl font-bold">Tournée 2026</h2>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {concerts.map((c, i) => {
            const isSoldOut = c.status === "SOLD OUT";
            return (
              <div
                key={i}
                className={`group relative bg-white rounded-[32px] border border-[#F0EDED] overflow-hidden transition-all ${
                  isSoldOut ? "opacity-60" : "hover:shadow-xl hover:-translate-y-0.5"
                }`}
              >
                <div className="flex flex-col md:flex-row items-stretch">
                  {/* Date block */}
                  <div className="flex items-center justify-center md:w-[140px] bg-gradient-to-br from-[#FDF2F2] to-[#FCF9F9] p-6 border-r border-[#F0EDED]">
                    <div className="text-center">
                      <p className="text-[10px] font-bold text-[#7F7575] uppercase tracking-widest">{c.weekday}</p>
                      <p className="text-[11px] font-bold text-[#A43073] uppercase tracking-widest mt-1">{c.month}</p>
                      <p className="text-5xl font-black text-[#545F73] leading-none mt-1">{c.day}</p>
                      <p className="text-[10px] font-bold text-[#7F7575] mt-1">{c.year}</p>
                    </div>
                  </div>

                  {/* Venue info */}
                  <div className="flex-1 p-6 flex flex-col justify-center">
                    <div className="flex items-start justify-between flex-wrap gap-3">
                      <div>
                        <h3 className="text-2xl font-bold text-[#545F73] leading-tight">{c.city}</h3>
                        <p className="text-sm text-[#7F7575] mt-0.5">{c.country}</p>
                      </div>
                      <Badge className={`${statusStyles[c.status]} text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border-0`}>
                        {c.status}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-4 text-sm text-[#4D4545]">
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-[#A43073]" />
                        <span className="font-medium">{c.venue}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users size={14} className="text-[#A43073]" />
                        <span>{c.capacity}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="text-[#A43073]" />
                        <span>Doors {c.doorsAt}</span>
                      </div>
                    </div>
                  </div>

                  {/* Price + CTA */}
                  <div className="flex flex-col justify-center items-end p-6 md:w-[220px] bg-[#FCF9F9] border-t md:border-t-0 md:border-l border-[#F0EDED]">
                    <p className="text-[10px] font-bold text-[#7F7575] uppercase tracking-widest">From</p>
                    <p className="text-3xl font-black text-[#545F73] leading-none mt-1">{c.priceFrom}</p>
                    {!isSoldOut && c.ticketsLeft < 100 && (
                      <p className="text-[10px] font-bold text-[#A43073] uppercase tracking-wider mt-1">
                        Only {c.ticketsLeft} left
                      </p>
                    )}
                    <Button
                      disabled={isSoldOut}
                      onClick={() => {
                        if (isSoldOut) return;
                        if (!user) { navigate("/login"); return; }
                        navigate(`/artist/${artist.id}/booking?concert=${i}`);
                      }}
                      className={`mt-3 rounded-full w-full h-11 text-xs font-bold uppercase tracking-wider shadow-md ${
                        isSoldOut
                          ? "bg-[#E5E0E0] text-[#7F7575] cursor-not-allowed"
                          : "bg-[#A43073] hover:bg-[#A43073]/90 text-white hover:scale-105 transition-transform"
                      }`}
                    >
                      <Ticket size={14} className="mr-2" />
                      {isSoldOut ? "Sold Out" : user ? "Book Now" : "Sign in to book"}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <footer className="py-12 mt-16 text-center border-t border-gray-100">
        <p className="text-xs text-[#7F7575] font-medium">© 2026 Hira Sonic Atelier. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default ArtistConcerts;
