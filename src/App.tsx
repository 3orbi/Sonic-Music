import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { PlayerProvider } from "./contexts/PlayerContext";
import { SubscriptionProvider } from "./contexts/SubscriptionContext";
import Navbar from "./components/Navbar";
import MiniPlayer from "./components/MiniPlayer";
import ProtectedRoute from "./components/ProtectedRoute";

import Index from "./pages/Index";
import Discover from "./pages/Discover";
import Login from "./pages/Login";
import Messaging from "./pages/Messaging";
import Pricing from "./pages/Pricing";
import ArtistProfile from "./pages/ArtistProfile";
import ArtistConcerts from "./pages/ArtistConcerts";
import ArtistMerch from "./pages/ArtistMerch";
import ArtistVisuals from "./pages/ArtistVisuals";
import ArtistBooking from "./pages/ArtistBooking";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <SubscriptionProvider>
      <PlayerProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Navbar />
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/discover" element={<Discover />} />
              <Route path="/login" element={<Login />} />
              <Route path="/abonnement" element={<Pricing />} />
              <Route path="/messaging" element={
                <ProtectedRoute>
                  <Messaging />
                </ProtectedRoute>
              } />
              <Route path="/artist/:id" element={<ArtistProfile />} />
              <Route path="/artist/:id/concerts" element={<ArtistConcerts />} />
              <Route path="/artist/:id/merch" element={<ArtistMerch />} />
              <Route path="/artist/:id/visuals" element={<ArtistVisuals />} />
              <Route path="/artist/:id/booking" element={<ArtistBooking />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <MiniPlayer />
          </BrowserRouter>
        </TooltipProvider>
      </PlayerProvider>
      </SubscriptionProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
