import { useEffect, useRef } from "react";

const COLORS = [
  "#3B82F6", "#60A5FA", "#93C5FD",
  "#A855F7", "#818CF8", "#C084FC",
  "#10B981", "#34D399",
  "#38BDF8", "#22D3EE",
  "#6366F1",
];

interface Dot {
  ox: number;
  oy: number;
  size: number;
  color: string;
  alpha: number;
}

function makeDots(n: number): Dot[] {
  return Array.from({ length: n }, () => {
    const angle = Math.random() * Math.PI * 2;
    const r = Math.pow(Math.random(), 0.5) * 115;
    return {
      ox: Math.cos(angle) * r,
      oy: Math.sin(angle) * r,
      size: 0.8 + Math.random() * 3,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      alpha: 0.3 + Math.random() * 0.7,
    };
  });
}

export default function CanvasBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dots = makeDots(220);
    let w = window.innerWidth;
    let h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;

    let mx = w / 2;
    let my = h / 2;
    let cx = w / 2;
    let cy = h / 2;
    let vx = 0;
    let vy = 0;
    let raf = 0;

    const SPRING = 0.07;
    const FRICTION = 0.82;

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
    };

    const onResize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
    };

    const tick = () => {
      ctx.clearRect(0, 0, w, h);

      vx = (vx + (mx - cx) * SPRING) * FRICTION;
      vy = (vy + (my - cy) * SPRING) * FRICTION;
      cx += vx;
      cy += vy;

      for (const d of dots) {
        ctx.beginPath();
        ctx.arc(cx + d.ox, cy + d.oy, d.size, 0, Math.PI * 2);
        ctx.globalAlpha = d.alpha;
        ctx.fillStyle = d.color;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("resize", onResize);
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        zIndex: 0,
        pointerEvents: "none",
      }}
    />
  );
}
