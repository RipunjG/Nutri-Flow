import { useEffect, useRef } from "react";
import { gsap, useGSAP } from "../../lib/gsap";
import { scoreColor, scoreLabel } from "../../utils/scoreColor";

interface Props { score: number; size?: number; }

export default function ScoreGauge({ score, size = 200 }: Props) {
  const color = scoreColor(score);
  const label = scoreLabel(score);
  const countRef  = useRef<SVGTextElement>(null);
  const arcRef    = useRef<SVGCircleElement>(null);
  const bloomRef  = useRef<SVGCircleElement>(null);

  const r     = (size / 2) - 20;
  const cx    = size / 2;
  const cy    = size / 2;
  const circ  = 2 * Math.PI * r;
  const arcLen = circ * 0.75;
  const filled = arcLen * (score / 100);

  const rOuter  = r + 10;
  const cOuter  = 2 * Math.PI * rOuter;
  const aOuter  = cOuter * 0.75;

  // GSAP-driven number count + arc draw
  useGSAP(() => {
    if (!countRef.current || !arcRef.current) return;

    // Counter
    const obj = { val: 0 };
    gsap.to(obj, {
      val: score,
      duration: 1.6,
      ease: "power3.out",
      onUpdate() {
        if (countRef.current) {
          countRef.current.textContent = String(Math.round(obj.val));
        }
      },
    });

    // Arc draw
    gsap.fromTo(
      arcRef.current,
      { strokeDasharray: `0 ${circ}` },
      { strokeDasharray: `${filled} ${circ}`, duration: 1.6, ease: "power3.out" }
    );

    if (bloomRef.current) {
      gsap.fromTo(
        bloomRef.current,
        { strokeDasharray: `0 ${circ}` },
        { strokeDasharray: `${filled} ${circ}`, duration: 1.8, ease: "power2.out" }
      );
    }
  }, { dependencies: [score, filled, circ] });

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, position: "relative" }}>
      {/* Pulse rings for excellent scores */}
      {score >= 85 && (
        <>
          <div style={{
            position: "absolute",
            width: size + 24, height: size + 24, borderRadius: "50%",
            border: `1px solid ${color}`,
            opacity: 0.18,
            animation: "pulse-ring 2.4s ease-in-out infinite",
            top: -12, left: -12, pointerEvents: "none",
          }} />
          <div style={{
            position: "absolute",
            width: size + 46, height: size + 46, borderRadius: "50%",
            border: `1px solid ${color}`,
            opacity: 0.08,
            animation: "pulse-ring 2.4s ease-in-out infinite 0.7s",
            top: -23, left: -23, pointerEvents: "none",
          }} />
        </>
      )}

      <svg width={size} height={size} style={{ overflow: "visible" }}>
        <defs>
          <filter id={`glow-${size}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id={`bloom-${size}`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge><feMergeNode in="blur" /></feMerge>
          </filter>
          <linearGradient id={`arc-g-${size}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={color} stopOpacity="0.45" />
            <stop offset="100%" stopColor={color} />
          </linearGradient>
        </defs>

        {/* Outer decorative ring */}
        <circle cx={cx} cy={cy} r={rOuter}
          fill="none" stroke="var(--border-faint)" strokeWidth={1}
          strokeDasharray={`${aOuter} ${cOuter}`} strokeLinecap="round"
          style={{ transform: "rotate(135deg)", transformOrigin: `${cx}px ${cy}px` }}
        />

        {/* Track */}
        <circle cx={cx} cy={cy} r={r}
          fill="none" stroke="var(--border-faint)" strokeWidth={12}
          strokeDasharray={`${arcLen} ${circ}`} strokeLinecap="round"
          style={{ transform: "rotate(135deg)", transformOrigin: `${cx}px ${cy}px` }}
        />

        {/* Bloom glow */}
        <circle ref={bloomRef} cx={cx} cy={cy} r={r}
          fill="none" stroke={color} strokeWidth={18} opacity={0.15}
          strokeDasharray={`0 ${circ}`} strokeLinecap="round"
          filter={`url(#bloom-${size})`}
          style={{ transform: "rotate(135deg)", transformOrigin: `${cx}px ${cy}px` }}
        />

        {/* Main arc */}
        <circle ref={arcRef} cx={cx} cy={cy} r={r}
          fill="none" stroke={`url(#arc-g-${size})`} strokeWidth={12}
          strokeDasharray={`0 ${circ}`} strokeLinecap="round"
          filter={`url(#glow-${size})`}
          style={{ transform: "rotate(135deg)", transformOrigin: `${cx}px ${cy}px` }}
        />

        {/* Score number — Instrument Serif italic */}
        <text
          ref={countRef}
          x={cx} y={cy - 4}
          textAnchor="middle" dominantBaseline="middle"
          fontSize={size * 0.26} fontWeight="400"
          fill={color}
          style={{
            fontFamily: "'Instrument Serif', Georgia, serif",
            fontStyle: "italic",
            letterSpacing: "-0.03em",
          }}
        >
          0
        </text>

        {/* /100 sub-label */}
        <text
          x={cx} y={cy + size * 0.16}
          textAnchor="middle" dominantBaseline="middle"
          fontSize={size * 0.075}
          fill="var(--text-3)"
          style={{ fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
        >
          / 100
        </text>
      </svg>

      {/* Label badge */}
      <div style={{
        background: `${color}14`,
        border: `1px solid ${color}35`,
        borderRadius: "var(--r-full)",
        padding: "5px 16px",
        color,
        fontWeight: 600,
        fontSize: 12,
        letterSpacing: "0.07em",
        textTransform: "uppercase",
      }}>
        {label}
      </div>
    </div>
  );
}
