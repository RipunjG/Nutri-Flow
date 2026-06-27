import { useRef, useState, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  style?: React.CSSProperties;
  className?: string;
  intensity?: number;
  disabled?: boolean;
}

export default function TiltCard({
  children, style, className, intensity = 6, disabled = false,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [shine, setShine] = useState({ px: 50, py: 50, show: false });

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    if (disabled || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ x: -ny * intensity, y: nx * intensity });
    setShine({ px: ((e.clientX - r.left) / r.width) * 100, py: ((e.clientY - r.top) / r.height) * 100, show: true });
  }

  function onLeave() {
    setTilt({ x: 0, y: 0 });
    setShine((s) => ({ ...s, show: false }));
  }

  const isResting = tilt.x === 0 && tilt.y === 0;

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={className}
      style={{
        ...style,
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: isResting ? "transform 0.55s cubic-bezier(0.23,1,0.32,1)" : "transform 0.12s ease",
        transformStyle: "preserve-3d",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{
        position: "absolute", inset: 0, borderRadius: "inherit",
        background: `radial-gradient(circle at ${shine.px}% ${shine.py}%, rgba(255,255,255,${shine.show ? 0.12 : 0}), transparent 55%)`,
        transition: "opacity 0.3s ease",
        pointerEvents: "none",
        zIndex: 1,
      }} />
      {children}
    </div>
  );
}
