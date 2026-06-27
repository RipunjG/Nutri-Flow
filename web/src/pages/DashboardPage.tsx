import { useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Flame, Beef, Wheat, Target, Utensils, Plus, ArrowUpRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getDailyDetail } from "../api/daily";
import { useAuthStore } from "../store/authStore";
import { scoreColor } from "../utils/scoreColor";
import { gsap, useGSAP } from "../lib/gsap";
import ScoreGauge from "../components/dashboard/ScoreGauge";
import MagneticButton from "../components/ui/MagneticButton";
import TiltCard from "../components/ui/TiltCard";
import { NutriFlowMark } from "../components/ui/NutriFlowLogo";

function todayStr() { return new Date().toISOString().split("T")[0]; }

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

const MACROS = [
  { key: "Target Calories (kcal)", label: "Calories", Icon: Flame,  unit: "kcal", emoji: "🔥" },
  { key: "Protein (g)",            label: "Protein",  Icon: Beef,   unit: "g"    },
  { key: "Fats (g)",               label: "Fats",     Icon: Target, unit: "g"    },
  { key: "Carbohydrates (g)",      label: "Carbs",    Icon: Wheat,  unit: "g"    },
];

const INPUT_TYPE_LABELS: Record<string, string> = {
  image: "Photo",
  voice: "Voice",
  text:  "Text",
};

export default function DashboardPage() {
  const user      = useAuthStore((s) => s.user);
  const nav       = useNavigate();
  const today     = todayStr();
  const firstName = user?.name?.split(" ")[0] ?? "there";
  const containerRef = useRef<HTMLDivElement>(null);
  const macroRef     = useRef<HTMLDivElement>(null);
  const mealsRef     = useRef<HTMLDivElement>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["daily", today],
    queryFn:  () => getDailyDetail(today),
    staleTime: 60_000,
  });

  // GSAP entrance animations scoped to containerRef
  useGSAP(() => {
    gsap.from(".dash-header", {
      y: 20, opacity: 0, duration: 0.6,
      ease: "power2.out", delay: 0.05,
    });
    gsap.from(".dash-score", {
      y: 24, opacity: 0, duration: 0.7,
      ease: "power2.out", delay: 0.15,
    });
  }, { scope: containerRef });

  useGSAP(() => {
    if (!data || !macroRef.current) return;
    gsap.from(".macro-card", {
      y: 20, opacity: 0,
      duration: 0.55,
      ease: "power2.out",
      stagger: 0.08,
      delay: 0.05,
    });
  }, { scope: macroRef, dependencies: [!!data] });

  useGSAP(() => {
    if (!data || data.meals.length === 0 || !mealsRef.current) return;
    gsap.from(".meal-row", {
      x: -16, opacity: 0,
      duration: 0.45,
      ease: "power2.out",
      stagger: 0.06,
      delay: 0.05,
    });
  }, { scope: mealsRef, dependencies: [data?.meals?.length] });

  return (
    <div ref={containerRef} className="page-wrapper">

      {/* ── Header ── */}
      <div className="dash-header" style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
          <p className="section-eyebrow">
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </p>
          <NutriFlowMark size={22} />
        </div>
        <h1 style={{
          fontFamily: "'Instrument Serif', Georgia, serif",
          fontStyle: "italic",
          fontSize: 32,
          fontWeight: 400,
          letterSpacing: "-0.025em",
          lineHeight: 1.1,
          color: "var(--text-1)",
        }}>
          {greeting()},{" "}
          <span style={{ color: "var(--accent)" }}>{firstName}</span>
        </h1>
      </div>

      {/* ── Score Gauge Card ── */}
      <TiltCard
        className="glass"
        style={{
          borderRadius: "var(--r-xl)",
          padding: "32px 24px 28px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          marginBottom: 24,
          border: "1px solid var(--border-default)",
        }}
        intensity={4}
      >
        <div className="dash-score" style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <p className="section-eyebrow" style={{ marginBottom: 24 }}>Daily Nutrition Score</p>
          {isLoading ? (
            <div style={{ height: 220, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ display: "flex", gap: 6 }}>
                {[0, 1, 2].map((i) => (
                  <div key={i} style={{
                    width: 6, height: 6, borderRadius: "50%",
                    background: "var(--accent)", opacity: 0.6,
                    animation: `bounce-dot 1.2s ease ${i * 0.2}s infinite`,
                  }} />
                ))}
              </div>
            </div>
          ) : error ? (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <p style={{ color: "var(--danger)", fontSize: 14, marginBottom: 6 }}>
                Couldn't load today's data.
              </p>
              <p style={{ color: "var(--text-3)", fontSize: 12 }}>
                Check your connection and refresh the page.
              </p>
            </div>
          ) : (
            <ScoreGauge score={data?.score ?? 0} size={200} />
          )}
        </div>
      </TiltCard>

      {/* ── Macro Cards ── */}
      {data && (
        <div
          ref={macroRef}
          style={{
            display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10,
            marginBottom: 16,
          }}
        >
          {MACROS.map(({ key, label, Icon, unit }) => {
            const target = data.targets[key];
            const actual = data.totals[key] ?? 0;
            const pct    = data.percentages[key] ?? 0;
            const color  = scoreColor(pct);
            const fill   = Math.min(pct, 100);

            return (
              <TiltCard
                key={key}
                className="macro-card"
                style={{
                  background: "var(--bg-card)",
                  border: `1px solid var(--border-default)`,
                  borderRadius: "var(--r-lg)",
                  padding: "14px 14px 12px",
                  overflow: "hidden",
                  borderTop: `2px solid ${color}`,
                }}
                intensity={6}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                  <span className="section-eyebrow">{label}</span>
                  <div style={{
                    width: 22, height: 22, borderRadius: "50%",
                    border: `1.5px solid ${color}40`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <Icon size={10} color={color} strokeWidth={2.5} />
                  </div>
                </div>

                <div style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 24,
                  fontWeight: 500,
                  color: "var(--text-1)",
                  letterSpacing: "-0.01em",
                  marginBottom: 1,
                  fontVariantNumeric: "tabular-nums",
                  lineHeight: 1,
                }}>
                  {actual % 1 === 0 ? actual : actual.toFixed(1)}
                </div>

                <div style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 10, color: "var(--text-3)", marginBottom: 10,
                  fontVariantNumeric: "tabular-nums",
                }}>
                  / {target?.value} {unit}
                </div>

                <div style={{
                  height: 3, borderRadius: "var(--r-full)",
                  background: "var(--border-faint)", overflow: "hidden",
                }}>
                  <div style={{
                    height: "100%", width: `${fill}%`,
                    background: color,
                    borderRadius: "var(--r-full)",
                    transition: "width 1s cubic-bezier(0.33, 1, 0.68, 1)",
                    position: "relative", overflow: "hidden",
                  }}>
                    <div style={{
                      position: "absolute", inset: 0,
                      background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)",
                      width: "50%",
                      animation: "shimmer 2.5s linear infinite",
                    }} />
                  </div>
                </div>
              </TiltCard>
            );
          })}
        </div>
      )}

      {/* ── CTA Buttons ── */}
      <div style={{ display: "flex", gap: 10, marginBottom: 28 }}>
        <MagneticButton
          className="btn-primary"
          style={{ flex: 1, padding: "14px 0", borderRadius: "var(--r-lg)", fontSize: 14 }}
          onClick={() => nav("/log")}
        >
          <Plus size={17} strokeWidth={2.5} />
          Log Meal
        </MagneticButton>

        <Link
          to={`/daily/${today}`}
          style={{
            flex: 1, padding: "14px 0", textAlign: "center",
            background: "var(--bg-card)",
            border: "1px solid var(--border-default)",
            color: "var(--text-2)", fontWeight: 500, fontSize: 14,
            borderRadius: "var(--r-lg)",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
            transition: "all 0.18s ease",
            letterSpacing: "0.01em",
          }}
        >
          Details
          <ArrowUpRight size={14} />
        </Link>
      </div>

      {/* ── Today's Meals ── */}
      {data && data.meals.length > 0 && (
        <div ref={mealsRef}>
          <p className="section-eyebrow" style={{ marginBottom: 12 }}>
            Today's Meals
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {data.meals.map((meal) => {
              const kcal = meal.nutrients.find((n) => n.nutrient_key === "Target Calories (kcal)")?.amount ?? 0;
              const tag  = INPUT_TYPE_LABELS[meal.input_type] ?? meal.input_type;
              return (
                <div key={meal.id} className="meal-row" style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border-default)",
                  borderRadius: "var(--r-md)",
                  padding: "12px 14px",
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{
                      width: 30, height: 30, borderRadius: "var(--r-sm)", flexShrink: 0,
                      background: "var(--accent-dim)",
                      border: "1px solid var(--border-accent)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      <Utensils size={12} color="var(--accent)" />
                    </div>
                    <div>
                      <p style={{ color: "var(--text-1)", fontSize: 13, fontWeight: 500, lineHeight: 1.3 }}>
                        {meal.name ?? meal.ai_description ?? "Meal"}
                      </p>
                      <p style={{ color: "var(--text-3)", fontSize: 10, marginTop: 1, letterSpacing: "0.04em" }}>
                        {tag}
                      </p>
                    </div>
                  </div>
                  <div style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    background: "var(--accent-dim)",
                    border: "1px solid var(--border-accent)",
                    borderRadius: "var(--r-sm)",
                    padding: "3px 9px",
                    color: "var(--accent)", fontSize: 11, fontWeight: 500,
                    fontVariantNumeric: "tabular-nums", flexShrink: 0,
                  }}>
                    {Math.round(kcal)} kcal
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Empty state ── */}
      {data && data.meals.length === 0 && !isLoading && (
        <div style={{ textAlign: "center", padding: "28px 20px 44px" }}>
          <div style={{
            width: 52, height: 52, borderRadius: "50%",
            background: "var(--accent-dim)", border: "1px solid var(--border-accent)",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 14px",
          }}>
            <Utensils size={20} color="var(--accent)" />
          </div>
          <p style={{ color: "var(--text-2)", fontWeight: 600, marginBottom: 5, fontSize: 14 }}>
            No meals logged today
          </p>
          <p style={{ color: "var(--text-3)", fontSize: 13 }}>
            Log your first meal to start tracking
          </p>
        </div>
      )}
    </div>
  );
}
