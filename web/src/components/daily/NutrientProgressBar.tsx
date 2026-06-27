import { useEffect, useRef, useState } from "react";
import { scoreColor } from "../../utils/scoreColor";

interface Props {
  label: string;
  unit: string;
  actual: number;
  target: number;
  percentage: number;
  isAdjusted?: boolean;
  isSodium?: boolean;
  penalizesOverage?: boolean;
}

function fmt(v: number) { return v % 1 === 0 ? String(v) : v.toFixed(1); }

function stripLabel(label: string): string {
  return label
    .replace(/^Target /, "")
    .replace(/ \(kcal\)$/, "")
    .replace(/ \(g\)$/, "")
    .replace(/ \(mg\)$/, "")
    .replace(/ \(mcg\)$/, "")
    .replace(/ \(Liters\)$/, "");
}

export default function NutrientProgressBar({
  label, unit, actual, target, percentage,
  isAdjusted, isSodium, penalizesOverage,
}: Props) {
  const trackRef    = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const isOver      = penalizesOverage && actual > target;
  const barFill     = isSodium
    ? Math.min((actual / target) * 100, 100)
    : Math.min(percentage, 100);
  const color       = scoreColor(percentage);
  const shortLabel  = stripLabel(label);

  // Trigger the fill animation when the bar scrolls into view — one IO per bar,
  // disconnected immediately after firing (equivalent to gsap once:true).
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); io.disconnect(); } },
      { rootMargin: "0px 0px -4% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div style={{ marginBottom: 14 }}>
      {/* Row: label + value */}
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        marginBottom: 7,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ color: "var(--text-2)", fontSize: 13, fontWeight: 500 }}>
            {shortLabel}
          </span>
          {isAdjusted && (
            <span style={{
              background: "var(--accent-dim)", color: "var(--accent)",
              border: "1px solid var(--border-accent)",
              fontSize: 9, padding: "1px 7px", borderRadius: "var(--r-full)", fontWeight: 700,
              letterSpacing: "0.06em", textTransform: "uppercase",
            }}>
              Lab
            </span>
          )}
          {isOver && (
            <span style={{
              background: "rgba(239,68,68,0.10)", color: "var(--danger)",
              border: "1px solid rgba(239,68,68,0.25)",
              fontSize: 9, padding: "1px 7px", borderRadius: "var(--r-full)", fontWeight: 700,
              letterSpacing: "0.06em", textTransform: "uppercase",
            }}>
              Over
            </span>
          )}
        </div>
        <span style={{
          fontFamily: "'JetBrains Mono', monospace",
          color: "var(--text-3)", fontSize: 11,
          fontVariantNumeric: "tabular-nums",
        }}>
          {fmt(actual)}/{fmt(target)} {unit}
        </span>
      </div>

      {/* Bar track */}
      <div
        ref={trackRef}
        style={{
          height: 6, borderRadius: "var(--r-full)",
          background: "var(--border-faint)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: visible ? `${barFill}%` : "0%",
            borderRadius: "var(--r-full)",
            background: `linear-gradient(90deg, ${color}70, ${color})`,
            transition: "width 1.1s cubic-bezier(0.33, 1, 0.68, 1)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Shimmer sweep */}
          <div style={{
            position: "absolute", inset: 0,
            background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.22) 50%, transparent 100%)",
            width: "50%",
            animation: "shimmer 2.8s linear infinite",
          }} />
        </div>
      </div>
    </div>
  );
}
