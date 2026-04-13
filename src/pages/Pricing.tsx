import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Headphones, Users, Loader2, Star, Zap, Crown } from "lucide-react";
import { stripePromise } from "@/lib/stripe";

const plans = [
  {
    name: "Gratuit",
    priceId: null,
    price: "0€",
    period: "/pour toujours",
    highlighted: false,
    popular: false,
    icon: Zap,
    buttonLabel: "Commencer",
    features: [
      { text: "Qualité audio standard", active: true },
      { text: "Écoute avec publicités", active: true },
      { text: "Accès catalogue limité", active: true },
      { text: "Téléchargements hors-ligne", active: false },
      { text: "Contenu exclusif artistes", active: false },
    ],
  },
  {
    name: "Standard",
    priceId: "price_standard_placeholder",
    price: "9,99€",
    period: "/mois",
    highlighted: true,
    popular: true,
    icon: Star,
    buttonLabel: "Choisir ce plan",
    features: [
      { text: "Audio haute fidélité (320kbps)", active: true },
      { text: "Expérience sans publicité", active: true },
      { text: "Téléchargements illimités", active: true },
      { text: "Sorties exclusives du Vault", active: true },
      { text: "Abonnement artistes illimité", active: true },
    ],
  },
  {
    name: "Premium",
    priceId: "price_premium_placeholder",
    price: "19,99€",
    period: "/mois",
    highlighted: false,
    popular: false,
    icon: Crown,
    buttonLabel: "Choisir ce plan",
    features: [
      { text: "Audio spatial sans perte", active: true },
      { text: "Qualité Master authentifiée", active: true },
      { text: "Jusqu'à 6 membres famille", active: true },
      { text: "Accès prioritaire billetterie", active: true },
      { text: "Merchandising en avant-première", active: true },
    ],
  },
];

const Pricing = () => {
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [hoveredPlan, setHoveredPlan] = useState<string | null>(null);

  const handleCheckout = async (priceId: string | null, planName: string) => {
    if (!priceId) return;
    if (!stripePromise) {
      alert("Stripe n'est pas encore configuré. Ajoutez VITE_STRIPE_PUBLISHABLE_KEY dans votre fichier .env.");
      return;
    }
    setLoadingPlan(planName);
    try {
      await stripePromise;
      alert(`Le paiement Stripe s'ouvrirait pour le plan : ${planName} (${priceId}).`);
    } catch (err) {
      console.error("Erreur Stripe:", err);
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div className="bg-[#FCF9F9] min-h-screen pb-20">
      {/* Header */}
      <div className="pt-32 pb-16 text-center max-w-[800px] mx-auto px-4 md:px-8">
        <Badge className="bg-[#FDF2F2] text-[#A43073] hover:bg-[#FDF2F2] px-3 py-1 font-black text-[10px] tracking-[2px] uppercase border-0 rounded-full">
          ABONNEMENT
        </Badge>
        <h1 className="mt-4 font-black text-[48px] md:text-[72px] leading-[1] text-[#545F73]" style={{ letterSpacing: -3.6 }}>
          Investissez dans le son.
        </h1>
        <p className="mt-6 text-lg text-[#4D4545] leading-7">
          Choisissez le plan qui correspond à votre style d'écoute. Passez à un plan supérieur à tout moment.
        </p>
      </div>

      {/* Pricing Cards */}
      <div className="max-w-[1120px] mx-auto px-4 md:px-8 flex gap-6 flex-col md:flex-row items-stretch">
        {plans.map((plan) => {
          const Icon = plan.icon;
          const isHovered = hoveredPlan === plan.name;
          return (
            <div
              key={plan.name}
              onMouseEnter={() => setHoveredPlan(plan.name)}
              onMouseLeave={() => setHoveredPlan(null)}
              className={`flex-1 relative rounded-[32px] border overflow-hidden transition-all duration-500 flex flex-col ${
                plan.highlighted
                  ? "bg-gradient-to-br from-[#A43073] via-[#8C2660] to-[#6B1A48] border-[#A43073]/50 shadow-[0_20px_80px_rgba(164,48,115,0.35)] scale-[1.03] z-10"
                  : `bg-white border-[#F0EDED] shadow-sm ${isHovered ? "shadow-2xl -translate-y-2" : "hover:shadow-xl hover:-translate-y-1"}`
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-0.5 left-1/2 -translate-x-1/2">
                  <div className="bg-gradient-to-r from-amber-400 to-amber-500 text-white font-bold text-[10px] tracking-[2px] uppercase px-6 py-1.5 rounded-b-xl shadow-lg">
                    LE PLUS POPULAIRE
                  </div>
                </div>
              )}

              {/* Icon + Plan name */}
              <div className="p-8 pb-0">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-5 ${
                  plan.highlighted
                    ? "bg-white/15 backdrop-blur-sm"
                    : "bg-[#FDF2F2]"
                }`}>
                  <Icon size={22} className={plan.highlighted ? "text-white" : "text-[#A43073]"} />
                </div>
                <h3 className={`text-xl font-bold ${plan.highlighted ? "text-white" : "text-[#545F73]"}`}>
                  {plan.name}
                </h3>
                <div className="flex items-baseline gap-1 mt-3">
                  <span
                    className={`text-5xl font-black ${plan.highlighted ? "text-white" : "text-[#545F73]"}`}
                    style={{ letterSpacing: -2 }}
                  >
                    {plan.price}
                  </span>
                  <span className={`text-sm ${plan.highlighted ? "text-white/60" : "text-[#7F7575]"}`}>
                    {plan.period}
                  </span>
                </div>
              </div>

              {/* Features */}
              <div className="p-8 flex flex-col flex-1">
                <div className={`h-px mb-6 ${plan.highlighted ? "bg-white/15" : "bg-[#F0EDED]"}`} />

                <div className="flex flex-col gap-4 mb-8 flex-1">
                  {plan.features.map((feature) => (
                    <div key={feature.text} className="flex items-center gap-3">
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${
                          plan.highlighted
                            ? feature.active
                              ? "bg-white text-[#A43073]"
                              : "bg-white/10 text-white/30"
                            : feature.active
                              ? "bg-[#FDF2F2] text-[#A43073]"
                              : "bg-[#F6F3F3] text-[#7F7575]/40"
                        }`}
                      >
                        <Check size={12} strokeWidth={3} />
                      </div>
                      <span
                        className={`text-sm ${
                          plan.highlighted
                            ? feature.active
                              ? "text-white font-medium"
                              : "text-white/30 line-through"
                            : feature.active
                              ? "text-[#4D4545] font-medium"
                              : "text-[#7F7575]/50 line-through"
                        }`}
                      >
                        {feature.text}
                      </span>
                    </div>
                  ))}
                </div>

                <Button
                  onClick={() => handleCheckout(plan.priceId, plan.name)}
                  disabled={loadingPlan === plan.name}
                  className={`w-full rounded-full py-6 text-sm font-bold uppercase tracking-wider transition-all duration-300 hover:scale-[1.03] active:scale-[0.97] ${
                    plan.highlighted
                      ? "bg-white hover:bg-rose-50 text-[#A43073] shadow-[0_8px_30px_rgba(255,255,255,0.2)]"
                      : "bg-[#545F73] hover:bg-[#3D4555] text-white shadow-md hover:shadow-lg"
                  }`}
                >
                  {loadingPlan === plan.name ? <Loader2 size={16} className="animate-spin" /> : plan.buttonLabel}
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Trust strip */}
      <div className="max-w-[800px] mx-auto px-4 mt-12 flex flex-wrap justify-center gap-x-8 gap-y-3">
        {["Annulation à tout moment", "Sans engagement", "Paiement sécurisé", "Garantie satisfait"].map((text) => (
          <div key={text} className="flex items-center gap-2 text-xs text-[#7F7575]">
            <Check size={14} className="text-[#A43073]" />
            <span>{text}</span>
          </div>
        ))}
      </div>

      {/* Beyond Section */}
      <div className="max-w-[1080px] mx-auto px-4 md:px-8 py-24">
        <div className="flex gap-12 items-center flex-col md:flex-row">
          <div className="flex-1 w-full h-[400px] relative overflow-hidden rounded-[32px]">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: "url(https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=600&h=400&fit=crop)" }}
            />
            <div className="absolute inset-0 bg-gradient-to-br from-[#A43073]/30 via-transparent to-[#FDF2F2]/20" />
          </div>

          <div className="flex-1">
            <Badge className="bg-[#FDF2F2] text-[#A43073] hover:bg-[#FDF2F2] px-3 py-1 font-black text-[10px] tracking-[2px] uppercase border-0 rounded-full mb-4">
              POURQUOI NOUS CHOISIR
            </Badge>
            <h2 className="font-black text-[30px] text-[#545F73]" style={{ letterSpacing: -0.9 }}>
              Bien plus qu'un stream, c'est une archive.
            </h2>
            <div className="flex flex-col gap-8 mt-8">
              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 bg-[#FDF2F2]">
                  <Headphones size={20} className="text-[#A43073]" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-[#545F73]">Précision sans perte</h4>
                  <p className="mt-1 text-sm text-[#4D4545] leading-[23px]">
                    Vivez chaque note telle que l'artiste l'a voulue, avec un streaming audio sans perte en qualité studio.
                  </p>
                </div>
              </div>
              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 bg-[#FDF2F2]">
                  <Users size={20} className="text-[#A43073]" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-[#545F73]">Curation humaine</h4>
                  <p className="mt-1 text-sm text-[#4D4545] leading-[23px]">
                    Pas d'algorithmes. De vrais curateurs sélectionnent chaque playlist et recommandation rien que pour vous.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="py-12 text-center border-t border-[#F0EDED]">
        <p className="text-xs text-[#7F7575] font-medium">© 2026 Hira Sonic Atelier. Tous droits réservés.</p>
      </footer>
    </div>
  );
};

export default Pricing;
