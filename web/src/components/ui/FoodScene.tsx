import { useState } from "react";
import { Dumbbell, Sun, Zap, Leaf, Shield, Droplets, type LucideIcon } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

type BubbleDef = {
  id: string;
  label: string;
  value: string;
  color: string;
  Icon: LucideIcon;
  xPct: number;   // % from left of container
  dur: number;    // animation duration (s)
  delay: number;  // animation delay (s)
};

const BUBBLES: BubbleDef[] = [
  { id: "p",  label: "Protein",   value: "28g",   color: "#818cf8", Icon: Dumbbell, xPct: 14, dur: 5.4, delay: 0.0 },
  { id: "c",  label: "Vitamin C", value: "45mg",  color: "#fbbf24", Icon: Sun,      xPct: 82, dur: 6.2, delay: 1.3 },
  { id: "i",  label: "Iron",      value: "8mg",   color: "#f87171", Icon: Zap,      xPct: 54, dur: 4.9, delay: 2.6 },
  { id: "f",  label: "Fiber",     value: "14g",   color: "#4ade80", Icon: Leaf,     xPct: 28, dur: 5.8, delay: 3.5 },
  { id: "ca", label: "Calcium",   value: "210mg", color: "#38bdf8", Icon: Shield,   xPct: 68, dur: 5.1, delay: 1.9 },
  { id: "o",  label: "Omega-3",   value: "1.8g",  color: "#c084fc", Icon: Droplets, xPct: 42, dur: 4.6, delay: 4.3 },
];

function FoodBowlSVG({ isDark }: { isDark: boolean }) {
  return (
    <svg viewBox="0 0 200 170" width="200" height="170" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="fg-bowl-g" cx="35%" cy="25%" r="75%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor={isDark ? "#d4dff0" : "#e2eaf5"} />
        </radialGradient>
        <filter id="fg-dshadow" x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="6" stdDeviation="9" floodColor="rgba(0,0,0,0.18)" />
        </filter>
        {/* Mask makes the rim a donut so inside food shows through */}
        <mask id="fg-rim-mask">
          <rect width="200" height="170" fill="white" />
          <ellipse cx="100" cy="86" rx="57" ry="11" fill="black" />
        </mask>
      </defs>

      {/* Plate shadow */}
      <ellipse cx="100" cy="164" rx="70" ry="9" fill="rgba(0,0,0,0.13)" />

      {/* Bowl body (below the rim) */}
      <path d="M 30 86 Q 30 155 100 155 Q 170 155 170 86 Z"
        fill="url(#fg-bowl-g)" filter="url(#fg-dshadow)" />

      {/* ── INSIDE-BOWL FOOD (visible through the rim donut hole) ── */}
      <ellipse cx="100" cy="86" rx="55" ry="10" fill="#4ade80" />
      <ellipse cx="82" cy="84" rx="17" ry="8" fill="#86efac" />
      <ellipse cx="120" cy="85" rx="14" ry="7" fill="#22c55e" opacity="0.72" />
      {/* carrot ribbon */}
      <path d="M 76 96 Q 97 91 120 97" stroke="#f97316" strokeWidth="5" fill="none" strokeLinecap="round" />
      {/* quinoa seeds */}
      <circle cx="82" cy="110" r="2.4" fill="#fbbf24" opacity="0.82" />
      <circle cx="92" cy="108" r="2.4" fill="#fbbf24" opacity="0.82" />
      <circle cx="101" cy="112" r="2.4" fill="#fbbf24" opacity="0.82" />
      <circle cx="111" cy="108" r="2.4" fill="#fbbf24" opacity="0.82" />

      {/* ── ABOVE-RIM FOOD ITEMS ── */}

      {/* Lemon wedge (far left) */}
      <path d="M 36 88 L 48 64 Q 58 74 50 96 Z" fill="#fef08a" />
      <path d="M 36 88 L 48 64" stroke="#fde047" strokeWidth="1.5" fill="none" />
      <path d="M 36 88 L 50 96" stroke="#fde047" strokeWidth="1.5" fill="none" />
      <line x1="43" y1="82" x2="49" y2="73" stroke="#fde047" strokeWidth="1" opacity="0.6" />

      {/* Avocado half (left-center) */}
      <ellipse cx="75" cy="70" rx="22" ry="25" fill="#6ee7b7" />
      <ellipse cx="75" cy="74" rx="15" ry="17" fill="#34d399" />
      <ellipse cx="75" cy="78" rx="8.5" ry="9.5" fill="#064e3b" />
      <ellipse cx="75" cy="77" rx="4.5" ry="5.5" fill="#7c2d12" />
      <ellipse cx="67" cy="61" rx="6" ry="3.5" fill="rgba(255,255,255,0.22)"
        transform="rotate(-28 67 61)" />

      {/* Blueberries (center-left, highest up) */}
      <circle cx="104" cy="54" r="10" fill="#6d28d9" />
      <circle cx="93"  cy="49" r="10" fill="#7c3aed" />
      <circle cx="114" cy="50" r="9"  fill="#5b21b6" />
      <circle cx="102" cy="42" r="8"  fill="#4c1d95" />
      <circle cx="113" cy="44" r="6"  fill="#6d28d9" />
      <circle cx="101" cy="50" r="2.5" fill="rgba(255,255,255,0.42)" />
      <circle cx="92"  cy="46" r="2"   fill="rgba(255,255,255,0.36)" />

      {/* Cherry tomatoes (right) */}
      <circle cx="134" cy="62" r="19" fill="#f87171" />
      <circle cx="129" cy="57" r="5"  fill="rgba(255,255,255,0.3)" />
      <line x1="134" y1="43" x2="134" y2="52" stroke="#16a34a" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="153" cy="76" r="15" fill="#ef4444" />
      <circle cx="149" cy="72" r="3.5" fill="rgba(255,255,255,0.24)" />
      <line x1="153" y1="61" x2="153" y2="69" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" />

      {/* ── BOWL RIM as a donut ring ── */}
      <ellipse cx="100" cy="86" rx="70" ry="17"
        fill="url(#fg-bowl-g)" stroke="#c6d2e0" strokeWidth="1.5"
        mask="url(#fg-rim-mask)" />

      {/* Rim top highlight arc */}
      <path d="M 40 82 Q 68 70 100 69 Q 132 70 160 82"
        fill="none" stroke="rgba(255,255,255,0.72)" strokeWidth="2" strokeLinecap="round" />
      {/* Rim inner shadow line */}
      <ellipse cx="100" cy="86" rx="58" ry="12" fill="none"
        stroke="rgba(0,0,0,0.06)" strokeWidth="3" />

      {/* Dark-mode warm overlay */}
      {isDark && (
        <ellipse cx="100" cy="86" rx="70" ry="18" fill="rgba(251,191,36,0.07)" />
      )}

      {/* Fork (right side) */}
      <rect x="176" y="58" width="3.5" height="62" rx="1.75" fill="#94a3b8" />
      <rect x="169" y="51" width="2.5" height="26" rx="1.25" fill="#94a3b8" />
      <rect x="175" y="51" width="2.5" height="26" rx="1.25" fill="#94a3b8" />
      <rect x="181" y="51" width="2.5" height="26" rx="1.25" fill="#94a3b8" />
      <path d="M 169 77 Q 172 87 178 89" stroke="#94a3b8" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M 181 77 Q 179 87 179 89" stroke="#94a3b8" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function PendantLamp() {
  return (
    /* Centering wrapper (no animation) */
    <div style={{
      position: "absolute", top: -58, left: "50%",
      transform: "translateX(-50%)",
      pointerEvents: "none",
      zIndex: 3,
    }}>
      {/* Sway wrapper */}
      <div style={{
        display: "flex", flexDirection: "column", alignItems: "center",
        animation: "lamp-sway 5s ease-in-out infinite",
        transformOrigin: "50% 0%",
      }}>
        {/* Cord */}
        <div style={{ width: 2, height: 40, background: "#92400e", borderRadius: 1 }} />
        {/* Lamp shade (SVG trapezoid) */}
        <svg width="58" height="40" viewBox="0 0 58 40">
          <polygon points="4,0 54,0 46,40 12,40" fill="#92400e" />
          <polygon points="4,0 54,0 50,6  8,6"  fill="#b45309" />
          <polygon points="12,40 46,40 43,36 15,36" fill="#78350f" />
        </svg>
        {/* Bulb glow */}
        <div style={{
          width: 14, height: 14, borderRadius: "50%",
          background: "#fef08a",
          marginTop: -8,
          boxShadow:
            "0 0 12px 6px rgba(254,240,138,0.75), 0 0 28px 14px rgba(251,191,36,0.38)",
          animation: "lamp-flicker 8s ease-in-out infinite",
        }} />
      </div>
    </div>
  );
}

interface FoodSceneProps {
  compact?: boolean;
}

export default function FoodScene({ compact = false }: FoodSceneProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [clickedId,  setClickedId]  = useState<string | null>(null);

  const W = compact ? 270 : 350;
  const H = compact ? 230 : 300;

  function handleClick(id: string) {
    setClickedId(id);
    setTimeout(() => setClickedId(null), 480);
  }

  const bowlScale = compact ? 0.8 : 1;

  return (
    <div style={{ position: "relative", width: W, height: H, margin: "0 auto" }}>

      {/* ── Light cone (dark mode only) ── */}
      {isDark && (
        /* centering wrapper */
        <div style={{
          position: "absolute", top: 0, left: "calc(50% - 140px)",
          width: 280, height: H,
          pointerEvents: "none", zIndex: 0,
        }}>
          <div style={{
            width: "100%", height: "100%",
            background:
              "radial-gradient(ellipse 150px 220px at 50% 0%, rgba(251,191,36,0.22) 0%, rgba(251,191,36,0.08) 40%, transparent 80%)",
            animation: "lamp-sway 5s ease-in-out infinite",
            transformOrigin: "50% 0%",
          }} />
        </div>
      )}

      {/* ── Ambient glow behind bowl ── */}
      <div style={{
        position: "absolute",
        bottom: 16, left: "50%",
        transform: "translateX(-50%)",
        width: 200, height: 70,
        borderRadius: "50%",
        background: isDark
          ? "radial-gradient(ellipse, rgba(251,191,36,0.2) 0%, transparent 70%)"
          : "radial-gradient(ellipse, rgba(99,102,241,0.13) 0%, transparent 70%)",
        filter: "blur(14px)",
        pointerEvents: "none",
        zIndex: 0,
        animation: "warm-pulse 4s ease-in-out infinite",
      }} />

      {/* ── Pendant lamp (dark mode only) ── */}
      {isDark && <PendantLamp />}

      {/* ── Food bowl ── */}
      <div style={{
        position: "absolute",
        bottom: 8, left: "50%",
        transform: `translateX(-50%) scale(${bowlScale})`,
        transformOrigin: "bottom center",
        zIndex: 1,
        filter: isDark
          ? "drop-shadow(0 0 22px rgba(251,191,36,0.2))"
          : "drop-shadow(0 10px 22px rgba(0,0,0,0.14))",
        animation: "float 4.5s ease-in-out infinite",
      }}>
        <FoodBowlSVG isDark={isDark} />
      </div>

      {/* ── Nutrient bubbles ── */}
      {BUBBLES.map((b) => {
        const isHov = hoveredId === b.id;
        const isClk = clickedId  === b.id;
        return (
          <div
            key={b.id}
            style={{
              position: "absolute",
              left: `${b.xPct}%`,
              bottom: compact ? "56%" : "52%",
              transform: "translateX(-50%)",
              zIndex: 2,
            }}
          >
            {/* Animation wrapper — pause on hover to freeze in place */}
            <div style={{
              animation: `bubble-rise ${b.dur}s ease-in-out ${b.delay}s infinite`,
              animationPlayState: isHov ? "paused" : "running",
            }}>
              {/* Interactive pill */}
              <div
                role="button"
                tabIndex={0}
                aria-label={`${b.label}: ${b.value}`}
                onMouseEnter={() => setHoveredId(b.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => handleClick(b.id)}
                onKeyDown={(e) => e.key === "Enter" && handleClick(b.id)}
                style={{
                  display: "flex", alignItems: "center", gap: 5,
                  padding: isHov ? "7px 13px" : "5px 10px",
                  background: isHov
                    ? (isDark ? `${b.color}1e` : `${b.color}16`)
                    : (isDark ? "rgba(8,14,40,0.78)" : "rgba(255,255,255,0.82)"),
                  backdropFilter: "blur(14px)",
                  WebkitBackdropFilter: "blur(14px)",
                  border: `1.5px solid ${isHov ? b.color + "80" : b.color + "42"}`,
                  borderRadius: 9999,
                  boxShadow: isHov
                    ? `0 6px 22px ${b.color}42, 0 0 0 3px ${b.color}1e`
                    : `0 2px 10px ${b.color}22`,
                  transform: isClk
                    ? "scale(0.86)"
                    : isHov
                    ? "scale(1.18)"
                    : "scale(1)",
                  transition: "all 0.28s cubic-bezier(0.34,1.56,0.64,1)",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  outline: "none",
                }}
              >
                <b.Icon
                  size={isHov ? 12 : 11}
                  color={b.color}
                  strokeWidth={2.5}
                />
                <span style={{
                  fontSize: isHov ? 12 : 11,
                  color: isHov
                    ? b.color
                    : (isDark ? "rgba(200,214,240,0.92)" : b.color),
                  fontWeight: 700,
                  lineHeight: 1,
                }}>
                  {isHov ? `${b.label}: ${b.value}` : b.label}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
