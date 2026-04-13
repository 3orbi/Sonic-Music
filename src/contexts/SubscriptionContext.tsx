import { createContext, useContext, useState, useCallback, ReactNode } from "react";

interface SubscriptionContextType {
  subscribedArtists: Set<string>;
  isSubscribed: (artistId: string) => boolean;
  toggleSubscription: (artistId: string) => void;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export const SubscriptionProvider = ({ children }: { children: ReactNode }) => {
  const [subscribedArtists, setSubscribedArtists] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem("hira_subscriptions");
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  const isSubscribed = useCallback((artistId: string) => subscribedArtists.has(artistId), [subscribedArtists]);

  const toggleSubscription = useCallback((artistId: string) => {
    setSubscribedArtists((prev) => {
      const next = new Set(prev);
      if (next.has(artistId)) next.delete(artistId); else next.add(artistId);
      localStorage.setItem("hira_subscriptions", JSON.stringify([...next]));
      return next;
    });
  }, []);

  return (
    <SubscriptionContext.Provider value={{ subscribedArtists, isSubscribed, toggleSubscription }}>
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscription = () => {
  const context = useContext(SubscriptionContext);
  if (!context) throw new Error("useSubscription must be used within a SubscriptionProvider");
  return context;
};
