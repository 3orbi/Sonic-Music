import { useState, useEffect, useRef } from "react";

const GENERIC_FALLBACK = "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=600&auto=format&fit=crop";

interface SafeImageProps {
  src: string | undefined | null;
  alt: string;
  fallback?: string;
  className?: string;
}

const SafeImage = ({ src, alt, fallback, className = "" }: SafeImageProps) => {
  const [loaded, setLoaded] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(src || fallback || GENERIC_FALLBACK);
  const triedFallback = useRef(false);

  useEffect(() => {
    triedFallback.current = false;
    setLoaded(false);
    setCurrentSrc(src || fallback || GENERIC_FALLBACK);
  }, [src, fallback]);

  return (
    <>
      {!loaded && (
        <div className={`animate-pulse bg-[#E5E0E0] ${className}`} />
      )}
      <img
        src={currentSrc}
        alt={alt}
        className={`${className} ${loaded ? "" : "hidden"}`}
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (!triedFallback.current) {
            triedFallback.current = true;
            setCurrentSrc(fallback || GENERIC_FALLBACK);
          } else {
            setCurrentSrc(GENERIC_FALLBACK);
            setLoaded(true);
          }
        }}
      />
    </>
  );
};

export default SafeImage;
