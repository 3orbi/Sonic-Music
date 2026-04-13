import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { artists, getArtist } from "@/data/musicData";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ArrowLeft, MapPin, Calendar, Clock, Users, Ticket, CreditCard, CheckCircle, Shield } from "lucide-react";

const HERO_FALLBACK_AVATAR = "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=600&auto=format&fit=crop";

// Venue coordinates for the map (OpenStreetMap embed)
const venueCoords: Record<string, { lat: number; lng: number; address: string }> = {
  "Accor Arena": { lat: 48.8383, lng: 2.3786, address: "8 Bd de Bercy, 75012 Paris" },
  "Le Dôme": { lat: 43.2707, lng: 5.3972, address: "48 Av. de Saint-Just, 13004 Marseille" },
  "LDLC Arena": { lat: 45.7688, lng: 4.9487, address: "10 Pl. Alexandre Astier, 69100 Villeurbanne" },
  "Forest National": { lat: 50.8114, lng: 4.3345, address: "36 Av. Victor Rousseau, 1190 Bruxelles" },
  "Ziggo Dome": { lat: 52.3137, lng: 4.9363, address: "De Passage 100, 1101 AX Amsterdam" },
  "O2 Arena": { lat: 51.5030, lng: 0.0032, address: "Peninsula Square, London SE10 0DX" },
  "Mercedes-Benz Arena": { lat: 52.5075, lng: 13.4432, address: "Mercedes-Platz 1, 10243 Berlin" },
  "Mediolanum Forum": { lat: 45.4787, lng: 9.0928, address: "Via Giuseppe di Vittorio, 6, 20090 Assago MI" },
  "WiZink Center": { lat: 40.4255, lng: -3.6910, address: "Av. de Felipe II, s/n, 28009 Madrid" },
  "Arena": { lat: 46.2088, lng: 6.1434, address: "Rte des Batailleux 3, 1218 Le Grand-Saconnex" },
  "Rockhal": { lat: 49.5022, lng: 5.9484, address: "5 Av. du Rock'n'Roll, 4361 Esch-sur-Alzette" },
  "Palais Nikaïa": { lat: 43.6761, lng: 7.2071, address: "163 Bd du Mercantour, 06200 Nice" },
};

// Regenerate concert data (same deterministic logic as ArtistConcerts)
interface Concert {
  month: string; day: string; year: string; weekday: string;
  city: string; country: string; venue: string; capacity: string;
  doorsAt: string; priceFrom: string;
  status: "SOLD OUT" | "FEW LEFT" | "AVAILABLE" | "ON SALE SOON";
  ticketsLeft: number;
}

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
  const hash = (s: string) => s.split("").reduce((a, c) => ((a << 5) - a + c.charCodeAt(0)) | 0, 0);
  const seed = Math.abs(hash(artistId));
  const rand = (offset: number) => ((seed * 9301 + offset * 49297) % 233280) / 233280;

  return tourCities.slice(0, 9).map((c, i) => {
    const r1 = rand(i); const r2 = rand(i + 100);
    const statusRoll = rand(i + 200);
    const status: Concert["status"] =
      statusRoll < 0.2 ? "SOLD OUT" : statusRoll < 0.4 ? "FEW LEFT" : statusRoll < 0.9 ? "AVAILABLE" : "ON SALE SOON";
    return {
      month: months[Math.floor(r1 * months.length)],
      day: String(Math.floor(r2 * 28) + 1).padStart(2, "0"),
      year: "2026", weekday: weekdays[Math.floor(rand(i + 300) * weekdays.length)],
      city: c.city, country: c.country, venue: c.venue, capacity: c.capacity,
      doorsAt: `${18 + Math.floor(rand(i + 400) * 4)}:00`,
      priceFrom: `${35 + Math.floor(rand(i + 500) * 85)}€`,
      status,
      ticketsLeft: status === "SOLD OUT" ? 0 : status === "FEW LEFT" ? Math.floor(rand(i + 600) * 50) + 5 : Math.floor(rand(i + 600) * 800) + 200,
    };
  });
};

const ArtistBooking = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const concertIndex = parseInt(searchParams.get("concert") || "0", 10);
  const navigate = useNavigate();
  const { user } = useAuth();
  const artist = getArtist(id || "plk") || artists[0];

  const [avatar, setAvatar] = useState(HERO_FALLBACK_AVATAR);
  const [qty, setQty] = useState(1);
  const [confirmed, setConfirmed] = useState(false);

  const concerts = generateConcerts(artist.id);
  const concert = concerts[concertIndex] || concerts[0];
  const coords = venueCoords[concert.venue];
  const priceNum = parseInt(concert.priceFrom);
  const total = priceNum * qty;
  const fees = Math.round(total * 0.05);

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(artist.name)}&entity=album&limit=3`)
      .then((r) => r.json())
      .then((d) => {
        const m = d.results?.find((r: any) => r.artistName?.toLowerCase().includes(artist.name.toLowerCase().split(" ")[0]));
        if (m?.artworkUrl100) setAvatar(m.artworkUrl100.replace("100x100bb", "600x600bb"));
      })
      .catch(() => {});
  }, [artist.name, user, navigate]);

  if (confirmed) {
    return (
      <div className="bg-[#FCF9F9] min-h-screen flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 rounded-full bg-[#FDF2F2] flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={40} className="text-[#A43073]" />
          </div>
          <h1 className="text-3xl font-black text-[#545F73] mb-3">Réservation confirmée !</h1>
          <p className="text-[#4D4545] mb-2">
            {artist.name} — {concert.venue}, {concert.city}
          </p>
          <p className="text-[#7F7575] text-sm mb-8">
            {concert.weekday} {concert.day} {concert.month} {concert.year} · Doors {concert.doorsAt}
          </p>
          <p className="text-[#7F7575] text-sm mb-8">
            Un email de confirmation a été envoyé à <strong className="text-[#545F73]">{user?.email}</strong>
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to={`/artist/${artist.id}/concerts`}>
              <Button className="rounded-full px-6 h-11 bg-[#A43073] hover:bg-[#7C1F56] text-white text-sm font-bold uppercase tracking-wider">
                Voir toutes les dates
              </Button>
            </Link>
            <Link to={`/artist/${artist.id}`}>
              <Button variant="outline" className="rounded-full px-6 h-11 border-[#F0EDED] text-[#545F73] text-sm font-bold uppercase tracking-wider hover:bg-[#F6F3F3]">
                Retour au profil
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FCF9F9] min-h-screen pb-24">
      {/* Header */}
      <div className="max-w-[1200px] mx-auto px-4 md:px-8 pt-24 pb-8">
        <Link to={`/artist/${artist.id}/concerts`}>
          <Button variant="ghost" className="rounded-full text-[#545F73] hover:bg-[#F6F3F3] gap-2 mb-6">
            <ArrowLeft size={16} /> Retour aux dates
          </Button>
        </Link>

        <div className="flex items-center gap-4 mb-8">
          <Avatar className="w-14 h-14 rounded-full border-2 border-[#FDF2F2] shadow-md overflow-hidden">
            <AvatarImage src={avatar} className="object-cover" />
            <AvatarFallback className="bg-[#FDF2F2] text-[#A43073] font-bold text-lg">{artist.name[0]}</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-[#545F73]">{artist.name}</h1>
            <p className="text-sm text-[#7F7575]">World Tour 2026</p>
          </div>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-4 md:px-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left — Concert details + Map */}
          <div className="flex-1">
            {/* Concert card */}
            <div className="bg-white rounded-[32px] border border-[#F0EDED] p-6 md:p-8 mb-6">
              <Badge className="bg-[#FDF2F2] text-[#A43073] text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border-0 mb-4">
                CONCERT
              </Badge>

              <div className="flex items-start gap-5">
                <div className="w-[80px] h-[80px] bg-gradient-to-br from-[#FDF2F2] to-[#FCF9F9] rounded-2xl flex flex-col items-center justify-center flex-shrink-0 shadow-sm">
                  <span className="text-[10px] font-bold text-[#A43073] uppercase">{concert.month}</span>
                  <span className="text-3xl font-black text-[#545F73] leading-none">{concert.day}</span>
                  <span className="text-[10px] font-bold text-[#7F7575]">{concert.year}</span>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[#545F73]">{concert.city}, {concert.country}</h2>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-3 text-sm text-[#4D4545]">
                    <div className="flex items-center gap-2">
                      <MapPin size={14} className="text-[#A43073]" />
                      <span className="font-medium">{concert.venue}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock size={14} className="text-[#A43073]" />
                      <span>Doors {concert.doorsAt}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users size={14} className="text-[#A43073]" />
                      <span>{concert.capacity} places</span>
                    </div>
                  </div>
                  {coords && (
                    <p className="text-xs text-[#7F7575] mt-2 flex items-center gap-1.5">
                      <MapPin size={12} className="text-[#A43073]" />
                      {coords.address}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Map */}
            {coords && (
              <div className="bg-white rounded-[32px] border border-[#F0EDED] overflow-hidden mb-6">
                <div className="p-5 border-b border-[#F0EDED]">
                  <h3 className="text-base font-bold text-[#545F73] flex items-center gap-2">
                    <MapPin size={16} className="text-[#A43073]" /> Localisation
                  </h3>
                </div>
                <iframe
                  title="Venue map"
                  width="100%"
                  height="350"
                  style={{ border: 0 }}
                  loading="lazy"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${coords.lng - 0.015}%2C${coords.lat - 0.01}%2C${coords.lng + 0.015}%2C${coords.lat + 0.01}&layer=mapnik&marker=${coords.lat}%2C${coords.lng}`}
                />
                <div className="p-4">
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-[#A43073] hover:underline flex items-center gap-1.5"
                  >
                    <MapPin size={14} /> Ouvrir dans Google Maps
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Right — Booking summary */}
          <div className="lg:w-[400px]">
            <div className="bg-white rounded-[32px] border border-[#F0EDED] p-6 md:p-8 sticky top-28">
              <h3 className="text-lg font-bold text-[#545F73] mb-6">Récapitulatif</h3>

              {/* Quantity */}
              <div className="flex items-center justify-between mb-6">
                <span className="text-sm text-[#4D4545] font-medium">Nombre de places</span>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    className="w-8 h-8 rounded-full bg-[#F6F3F3] text-[#545F73] font-bold flex items-center justify-center hover:bg-[#F0EDED] transition-colors"
                  >
                    −
                  </button>
                  <span className="text-lg font-bold text-[#545F73] w-6 text-center">{qty}</span>
                  <button
                    onClick={() => setQty(Math.min(6, qty + 1))}
                    className="w-8 h-8 rounded-full bg-[#F6F3F3] text-[#545F73] font-bold flex items-center justify-center hover:bg-[#F0EDED] transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="h-px bg-[#F0EDED] mb-5" />

              {/* Breakdown */}
              <div className="flex flex-col gap-3 mb-5">
                <div className="flex justify-between text-sm">
                  <span className="text-[#4D4545]">Billet × {qty}</span>
                  <span className="text-[#545F73] font-medium">{total}€</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#4D4545]">Frais de service</span>
                  <span className="text-[#545F73] font-medium">{fees}€</span>
                </div>
              </div>

              <div className="h-px bg-[#F0EDED] mb-5" />

              <div className="flex justify-between mb-6">
                <span className="text-base font-bold text-[#545F73]">Total</span>
                <span className="text-2xl font-black text-[#545F73]">{total + fees}€</span>
              </div>

              {/* CTA */}
              <Button
                onClick={() => setConfirmed(true)}
                className="w-full rounded-full h-14 bg-gradient-to-r from-[#A43073] to-[#7C1F56] text-white font-bold text-sm uppercase tracking-wider shadow-lg hover:scale-[1.02] active:scale-95 transition-all"
              >
                <CreditCard size={16} className="mr-2" />
                Confirmer la réservation
              </Button>

              {/* Trust */}
              <div className="flex flex-col gap-3 mt-6">
                <div className="flex items-center gap-2.5 text-xs text-[#7F7575]">
                  <Shield size={14} className="text-[#A43073] flex-shrink-0" />
                  Paiement sécurisé — Garantie remboursement
                </div>
                <div className="flex items-center gap-2.5 text-xs text-[#7F7575]">
                  <Ticket size={14} className="text-[#A43073] flex-shrink-0" />
                  E-billet envoyé par email immédiatement
                </div>
                <div className="flex items-center gap-2.5 text-xs text-[#7F7575]">
                  <CheckCircle size={14} className="text-[#A43073] flex-shrink-0" />
                  Annulation gratuite jusqu'à 48h avant
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="py-12 mt-16 text-center border-t border-[#F0EDED]">
        <p className="text-xs text-[#7F7575] font-medium">© 2026 Hira Sonic Atelier. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default ArtistBooking;
