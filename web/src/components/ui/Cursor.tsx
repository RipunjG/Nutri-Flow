import { useEffect, useRef } from "react";
import { gsap } from "../../lib/gsap";

export default function Cursor() {
  const dotRef  = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const pos     = useRef({ x: -100, y: -100, rx: -100, ry: -100 });
  const hovering = useRef(false);

  useEffect(() => {
    // Hide on touch devices
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const onMove = (e: MouseEvent) => {
      pos.current.x = e.clientX;
      pos.current.y = e.clientY;
      gsap.set(dotRef.current, { x: e.clientX, y: e.clientY });
    };

    const INTERACTIVE = "a, button, input, textarea, select, label, [role='button'], [data-magnetic]";

    const onOver = (e: MouseEvent) => {
      const target = (e.target as Element).closest(INTERACTIVE);
      if (target && !hovering.current) {
        hovering.current = true;
        ringRef.current?.classList.add("hovering");
      }
    };

    const onOut = (e: MouseEvent) => {
      const target = (e.target as Element).closest(INTERACTIVE);
      if (target && hovering.current) {
        hovering.current = false;
        ringRef.current?.classList.remove("hovering");
      }
    };

    const onDown = () => ringRef.current?.classList.add("clicking");
    const onUp   = () => ringRef.current?.classList.remove("clicking");

    window.addEventListener("mousemove", onMove);
    document.addEventListener("mouseover", onOver);
    document.addEventListener("mouseout", onOut);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("mouseup", onUp);

    // Lag ring animation
    let raf: number;
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const tick = () => {
      pos.current.rx = lerp(pos.current.rx, pos.current.x, 0.13);
      pos.current.ry = lerp(pos.current.ry, pos.current.y, 0.13);
      gsap.set(ringRef.current, { x: pos.current.rx, y: pos.current.ry });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("mouseup", onUp);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div ref={dotRef}  className="cursor-dot"  aria-hidden />
      <div ref={ringRef} className="cursor-ring" aria-hidden />
    </>
  );
}
