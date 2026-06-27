import { ReactNode, useEffect } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import { ScrollTrigger } from "../../lib/gsap";
import gsap from "gsap";

function LenisSync() {
  const lenis = useLenis();
  useEffect(() => {
    if (!lenis) return;
    // Sync Lenis's virtual scroll position into GSAP's ScrollTrigger
    lenis.on("scroll", ScrollTrigger.update);
    const ticker = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(ticker);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(ticker);
      // Lenis cleans up its own listeners on destroy; no need to call lenis.off here
    };
  }, [lenis]);
  return null;
}

export default function SmoothScroll({ children }: { children: ReactNode }) {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.1,
        duration: 1.2,
        smoothWheel: true,
        touchMultiplier: 1.5,
        infinite: false,
      }}
    >
      <LenisSync />
      {children}
    </ReactLenis>
  );
}
