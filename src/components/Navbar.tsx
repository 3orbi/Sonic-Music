import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Search, LogOut, MessageSquare, X, Home, Compass, Music, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/contexts/AuthContext";
import { artists } from "@/data/musicData";

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const isActive = (path: string) => location.pathname === path;

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const filteredArtists = searchQuery.trim()
    ? artists.filter((a) => a.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 5)
    : [];

  const navLinks = [
    { label: "Home", path: "/", icon: Home },
    { label: "Discover", path: "/discover", icon: Compass },
    { label: "Abonnement", path: "/abonnement", icon: DollarSign },
  ];

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-12 py-3"
      style={{
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        backgroundColor: "rgba(18,18,18,0.85)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      <Link to="/" className="select-none font-black text-xl text-white" style={{ letterSpacing: -1 }}>
        Hira Sonic Atelier
      </Link>

      <div className="hidden md:flex items-center gap-6">
        {navLinks.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={`text-sm font-medium transition-colors ${
              isActive(link.path) ? "text-white" : "text-sp-gray-200 hover:text-white"
            }`}
          >
            {link.label}
          </Link>
        ))}
      </div>

      <div className="flex items-center gap-2 relative">
        {searchOpen ? (
          <div className="relative">
            <Input
              autoFocus
              placeholder="Search artists..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onBlur={() => setTimeout(() => { setSearchOpen(false); setSearchQuery(""); }, 200)}
              className="w-[220px] h-9 rounded-full bg-sp-gray-700 border-0 pl-4 pr-8 text-sm text-white placeholder:text-sp-gray-300 focus-visible:ring-sp-green"
            />
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-0 top-0 w-9 h-9 rounded-full"
              onClick={() => { setSearchOpen(false); setSearchQuery(""); }}
            >
              <X size={14} className="text-sp-gray-200" />
            </Button>
            {filteredArtists.length > 0 && (
              <div className="absolute top-full mt-2 left-0 right-0 bg-sp-gray-800 rounded-xl shadow-2xl border border-white/10 overflow-hidden z-50">
                {filteredArtists.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-sp-gray-700 cursor-pointer transition-colors"
                    onMouseDown={() => { navigate(`/artist/${a.id}`); setSearchOpen(false); setSearchQuery(""); }}
                  >
                    <img
                      src={a.image}
                      alt={a.name}
                      className="w-8 h-8 rounded-full object-cover"
                      onError={(e) => { (e.target as HTMLImageElement).src = `https://placehold.co/32x32/242424/FFF?text=${a.name[0]}`; }}
                    />
                    <div>
                      <p className="text-sm font-medium text-white">{a.name}</p>
                      <p className="text-[10px] text-sp-gray-300">{a.genre}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full hover:bg-sp-gray-700"
            onClick={() => setSearchOpen(true)}
          >
            <Search size={18} className="text-sp-gray-200" />
          </Button>
        )}

        {user ? (
          <>
            <Link to="/messaging">
              <Button variant="ghost" size="icon" className="rounded-full hover:bg-sp-gray-700">
                <MessageSquare size={18} className="text-sp-gray-200" />
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full hover:bg-sp-gray-700"
              onClick={handleSignOut}
              title="Sign out"
            >
              <LogOut size={18} className="text-sp-gray-200" />
            </Button>
            <Avatar className="w-8 h-8">
              <AvatarFallback className="bg-sp-green text-black text-xs font-bold">
                {user.email?.[0]?.toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
          </>
        ) : (
          <Link to="/login">
            <button className="px-6 py-2 rounded-full text-sm font-semibold tracking-wide uppercase bg-white/5 backdrop-blur-md border border-white/10 text-white transition-all duration-300 ease-out hover:bg-rose-500 hover:border-rose-500 hover:text-white hover:shadow-[0_0_20px_rgba(244,63,94,0.3)] hover:scale-105 active:scale-95">
              Sign in
            </button>
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
