import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import { getDailyDetail, getDailyHistory } from "../api/daily";
import { deleteMeal } from "../api/meals";
import NutrientProgressBar from "../components/daily/NutrientProgressBar";
import ScoreGauge from "../components/dashboard/ScoreGauge";
import SuggestionPanel from "../components/suggestions/SuggestionPanel";
import TiltCard from "../components/ui/TiltCard";
import { NUTRIENT_SECTIONS, PENALIZES_OVERAGE } from "../utils/nutrientKeys";
import { scoreColor } from "../utils/scoreColor";
import { gsap, useGSAP } from "../lib/gsap";

function fmt(d: Date) { return d.toISOString().split("T")[0]; }

const TODAY = fmt(new Date());
const DAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

/* ── Mini Calendar ── */
function MiniCalendar({ selectedDate, onDateSelect }: {
  selectedDate: string;
  onDateSelect: (date: string) => void;
}) {
  const initDate = new Date(selectedDate + "T12:00:00");
  const [viewYear,  setViewYear]  = useState(initDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initDate.getMonth());

  useEffect(() => {
    const d = new Date(selectedDate + "T12:00:00");
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  }, [selectedDate]);

  const monthStart = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-01`;
  const monthEnd   = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${new Date(viewYear, viewMonth + 1, 0).getDate()}`;

  const { data: history } = useQuery({
    queryKey: ["history", viewYear, viewMonth],
    queryFn:  () => getDailyHistory(monthStart, monthEnd),
    staleTime: 5 * 60 * 1000,
  });

  const scoreMap: Record<string, number> = {};
  history?.forEach((h) => { scoreMap[h.date] = h.score; });

  const firstDow    = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array(firstDow).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const prevMonth = () => {
    if (viewMonth === 0) { setViewYear((y) => y - 1); setViewMonth(11); }
    else setViewMonth((m) => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewYear((y) => y + 1); setViewMonth(0); }
    else setViewMonth((m) => m + 1);
  };

  const monthLabel = new Date(viewYear, viewMonth).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const canGoNext = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}` <= TODAY.slice(0, 7);

  const calNavBtn: React.CSSProperties = {
    width: 28, height: 28, borderRadius: "var(--r-sm)",
    background: "var(--bg-elevated)", border: "1px solid var(--border-default)",
    color: "var(--text-2)", display: "flex", alignItems: "center", justifyContent: "center",
    transition: "all 0.15s ease",
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <button onClick={prevMonth} aria-label="Previous month" style={calNavBtn}>
          <ChevronLeft size={14} />
        </button>
        <span style={{ fontWeight: 600, fontSize: 13, color: "var(--text-1)" }}>{monthLabel}</span>
        <button
          onClick={nextMonth} disabled={!canGoNext} aria-label="Next month"
          style={{ ...calNavBtn, opacity: canGoNext ? 1 : 0.3 }}
        >
          <ChevronRight size={14} />
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", marginBottom: 4 }}>
        {DAY_LABELS.map((d) => (
          <div key={d} style={{ textAlign: "center", fontSize: 10, fontWeight: 600, color: "var(--text-3)", paddingBottom: 6 }}>
            {d}
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)" }}>
        {cells.map((day, i) => {
          if (day === null) return <div key={i} />;
          const dateStr    = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const isSelected = dateStr === selectedDate;
          const isToday    = dateStr === TODAY;
          const isFuture   = dateStr > TODAY;
          const score      = scoreMap[dateStr];
          const dotColor   = score !== undefined ? scoreColor(score) : null;

          return (
            <button
              key={i}
              onClick={() => !isFuture && onDateSelect(dateStr)}
              disabled={isFuture}
              aria-label={`Go to ${dateStr}`}
              style={{
                display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center",
                padding: "3px 0", background: "transparent", border: "none",
                gap: 3,
              }}
            >
              <div style={{
                width: 30, height: 30, display: "flex",
                alignItems: "center", justifyContent: "center",
                borderRadius: "50%",
                background: isSelected ? "var(--accent)" : "transparent",
                border: isToday && !isSelected ? `1.5px solid var(--accent)` : "1.5px solid transparent",
                color: isSelected ? "white" : isFuture ? "var(--text-3)" : isToday ? "var(--accent)" : "var(--text-1)",
                fontSize: 12,
                fontWeight: isSelected || isToday ? 700 : 400,
                transition: "all 0.15s ease",
                boxShadow: isSelected ? "0 2px 12px var(--accent-glow)" : "none",
              }}>
                {day}
              </div>
              <div style={{ height: 5, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {dotColor && !isSelected && (
                  <div style={{ width: 4, height: 4, borderRadius: "50%", background: dotColor }} />
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div style={{
        display: "flex", gap: 14, marginTop: 10, paddingTop: 10,
        borderTop: "1px solid var(--border-faint)", justifyContent: "center",
      }}>
        {[
          { color: "#22c55e", label: "Excellent" },
          { color: "#f59e0b", label: "Fair"      },
          { color: "#ef4444", label: "Needs work"},
        ].map(({ color, label }) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", background: color }} />
            <span style={{ fontSize: 10, color: "var(--text-3)" }}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Page ── */
export default function DailyDetailPage() {
  const { date: paramDate } = useParams<{ date: string }>();
  const nav = useNavigate();
  const qc  = useQueryClient();
  const [activeSection, setActiveSection] = useState("Macros & Calories");
  const tabLineRef  = useRef<HTMLDivElement>(null);
  const tabsRef     = useRef<HTMLDivElement>(null);
  const contentRef  = useRef<HTMLDivElement>(null);

  const dateStr = paramDate ?? TODAY;
  const dateObj = new Date(dateStr + "T12:00:00");
  const isToday = dateStr === TODAY;

  function shift(days: number) {
    const d = new Date(dateObj);
    d.setDate(d.getDate() + days);
    if (fmt(d) <= TODAY) nav(`/daily/${fmt(d)}`);
  }

  const { data, isLoading } = useQuery({
    queryKey: ["daily", dateStr],
    queryFn:  () => getDailyDetail(dateStr),
    staleTime: 60_000,
  });

  const { mutate: removeMeal } = useMutation({
    mutationFn: deleteMeal,
    onSuccess:  () => qc.invalidateQueries({ queryKey: ["daily", dateStr] }),
  });

  const sections = Object.keys(NUTRIENT_SECTIONS);

  // GSAP tab indicator animation
  useGSAP(() => {
    if (!tabsRef.current || !tabLineRef.current) return;
    const activeBtn = tabsRef.current.querySelector(`[data-tab="${activeSection}"]`) as HTMLElement;
    if (!activeBtn) return;
    const parentRect = tabsRef.current.getBoundingClientRect();
    const btnRect    = activeBtn.getBoundingClientRect();
    gsap.to(tabLineRef.current, {
      x: btnRect.left - parentRect.left,
      width: btnRect.width,
      duration: 0.28,
      ease: "power2.inOut",
    });
  }, { dependencies: [activeSection] });

  // Reveal content section on tab change
  useGSAP(() => {
    if (!contentRef.current) return;
    gsap.fromTo(contentRef.current,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.28, ease: "power2.out" }
    );
  }, { dependencies: [activeSection] });

  return (
    <div className="page-wrapper" style={{ maxWidth: 600 }}>

      {/* Heading */}
      <div style={{ marginBottom: 20, animation: "fade-up 0.4s cubic-bezier(0.16,1,0.3,1) 0.04s both" }}>
        <h1 style={{
          fontFamily: "'Instrument Serif', Georgia, serif",
          fontStyle: "italic",
          fontSize: 26, fontWeight: 400,
          letterSpacing: "-0.025em", color: "var(--text-1)",
        }}>
          Daily Nutrition
        </h1>
        <p style={{ color: "var(--text-3)", fontSize: 12, marginTop: 4, letterSpacing: "0.01em" }}>
          Tap any date to view its breakdown
        </p>
      </div>

      {/* Calendar */}
      <TiltCard
        className="glass"
        style={{
          background: "var(--bg-card)", border: "1px solid var(--border-default)",
          borderRadius: "var(--r-xl)", padding: "18px",
          marginBottom: 10, animation: "fade-up 0.4s cubic-bezier(0.16,1,0.3,1) 0.08s both",
        }}
        intensity={3} disabled
      >
        <MiniCalendar selectedDate={dateStr} onDateSelect={(d) => nav(`/daily/${d}`)} />
      </TiltCard>

      {/* Day navigator */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        marginBottom: 24, gap: 12,
        animation: "fade-up 0.4s cubic-bezier(0.16,1,0.3,1) 0.13s both",
      }}>
        <button
          onClick={() => shift(-1)} aria-label="Previous day"
          style={{
            width: 38, height: 38, borderRadius: "var(--r-md)", flexShrink: 0,
            background: "var(--bg-card)", border: "1px solid var(--border-default)",
            color: "var(--text-2)", display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all 0.18s ease",
          }}
        >
          <ChevronLeft size={16} />
        </button>

        <div style={{ textAlign: "center", flex: 1 }}>
          <p style={{ fontWeight: 600, fontSize: 14, color: "var(--text-1)" }}>
            {dateObj.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </p>
          {isToday && (
            <span style={{
              color: "var(--accent)", fontSize: 10, fontWeight: 600,
              background: "var(--accent-dim)", borderRadius: "var(--r-full)",
              padding: "2px 10px", display: "inline-block", marginTop: 4,
              border: "1px solid var(--border-accent)",
            }}>
              Today
            </span>
          )}
        </div>

        <button
          onClick={() => shift(1)} disabled={isToday} aria-label="Next day"
          style={{
            width: 38, height: 38, borderRadius: "var(--r-md)", flexShrink: 0,
            background: "var(--bg-card)", border: "1px solid var(--border-default)",
            color: isToday ? "var(--text-3)" : "var(--text-2)",
            display: "flex", alignItems: "center", justifyContent: "center",
            opacity: isToday ? 0.4 : 1, transition: "all 0.18s ease",
          }}
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Loading */}
      {isLoading && (
        <div style={{ display: "flex", justifyContent: "center", gap: 6, padding: "48px 0" }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{
              width: 7, height: 7, borderRadius: "50%",
              background: "var(--accent)",
              animation: `bounce-dot 1.2s ease ${i * 0.2}s infinite`,
            }} />
          ))}
        </div>
      )}

      {/* Content */}
      {data && !isLoading && (
        <>
          {/* Score gauge */}
          <TiltCard
            className="glass"
            style={{
              background: "var(--bg-card)", border: "1px solid var(--border-default)",
              borderRadius: "var(--r-xl)", padding: "28px 20px",
              display: "flex", flexDirection: "column", alignItems: "center",
              marginBottom: 22, animation: "fade-up 0.4s cubic-bezier(0.16,1,0.3,1) 0.18s both",
            }}
            intensity={4}
          >
            <ScoreGauge score={data.score} size={180} />
          </TiltCard>

          {/* Section tabs — GSAP-animated underline indicator */}
          <div
            ref={tabsRef}
            style={{
              position: "relative",
              display: "flex", gap: 0,
              marginBottom: 16,
              borderBottom: "1px solid var(--border-faint)",
              animation: "fade-up 0.4s cubic-bezier(0.16,1,0.3,1) 0.23s both",
              overflowX: "auto",
            }}
          >
            {/* Sliding indicator */}
            <div
              ref={tabLineRef}
              style={{
                position: "absolute", bottom: 0, height: 2,
                background: "var(--accent)",
                borderRadius: "var(--r-full) var(--r-full) 0 0",
                width: 0,
                transition: "none",
              }}
            />
            {sections.map((s) => {
              const active = activeSection === s;
              return (
                <button
                  key={s}
                  data-tab={s}
                  onClick={() => setActiveSection(s)}
                  style={{
                    flexShrink: 0, padding: "8px 14px",
                    border: "none", borderBottom: "2px solid transparent",
                    borderRadius: 0, background: "transparent",
                    color: active ? "var(--accent)" : "var(--text-3)",
                    fontSize: 12, fontWeight: active ? 600 : 400,
                    transition: "color 0.18s ease",
                    marginBottom: -1,
                    fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
                  }}
                >
                  {s}
                </button>
              );
            })}
          </div>

          {/* Nutrient bars — scroll-triggered via NutrientProgressBar */}
          <div ref={contentRef}>
            <TiltCard
              className="glass"
              style={{
                background: "var(--bg-card)", border: "1px solid var(--border-default)",
                borderRadius: "var(--r-xl)", padding: "18px",
                marginBottom: 18,
                contentVisibility: "auto",
                containIntrinsicSize: "0 400px",
              }}
              intensity={3} disabled
            >
              {NUTRIENT_SECTIONS[activeSection].map((key) => {
                const target = data.targets[key];
                const actual = data.totals[key] ?? 0;
                const pct    = data.percentages[key] ?? 0;
                if (!target) return null;
                return (
                  <NutrientProgressBar
                    key={key} label={key}
                    unit={target.unit} actual={actual}
                    target={target.value} percentage={pct}
                    isAdjusted={target.adjusted}
                    isSodium={key === "Sodium (mg)"}
                    penalizesOverage={PENALIZES_OVERAGE.has(key)}
                  />
                );
              })}
            </TiltCard>
          </div>

          {/* Meals list */}
          {data.meals.length > 0 && (
            <div style={{ marginBottom: 18, animation: "fade-up 0.4s cubic-bezier(0.16,1,0.3,1) 0.32s both" }}>
              <p className="section-eyebrow" style={{ marginBottom: 12 }}>Meals Logged</p>
              <div className="stagger" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {data.meals.map((meal) => {
                  const kcal = meal.nutrients.find((n) => n.nutrient_key === "Target Calories (kcal)")?.amount ?? 0;
                  return (
                    <div key={meal.id} style={{
                      background: "var(--bg-card)", border: "1px solid var(--border-default)",
                      borderRadius: "var(--r-md)", padding: "12px 14px",
                      display: "flex", justifyContent: "space-between", alignItems: "center",
                    }}>
                      <div>
                        <p style={{ color: "var(--text-1)", fontSize: 13, fontWeight: 500 }}>
                          {meal.name ?? meal.ai_description ?? "Meal"}
                        </p>
                        <p style={{
                          fontFamily: "'JetBrains Mono', monospace",
                          color: "var(--text-3)", fontSize: 10, marginTop: 2,
                          textTransform: "capitalize",
                        }}>
                          {meal.input_type} · {Math.round(kcal)} kcal
                        </p>
                      </div>
                      <button
                        onClick={() => { if (window.confirm(`Remove "${meal.name ?? meal.ai_description ?? "this meal"}"?`)) removeMeal(meal.id); }}
                        aria-label="Delete meal"
                        className="btn-icon-danger"
                        style={{ width: 36, height: 36 }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div style={{ animation: "fade-up 0.4s cubic-bezier(0.16,1,0.3,1) 0.38s both" }}>
            <SuggestionPanel date={dateStr} />
          </div>
        </>
      )}

      {!isLoading && !data?.meals?.length && data && (
        <div style={{ textAlign: "center", padding: "16px 0 32px" }}>
          <p style={{
            fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
            fontWeight: 600,
            fontSize: 16, color: "var(--text-2)", marginBottom: 6,
            letterSpacing: "-0.01em",
          }}>No meals this day</p>
          <p style={{ color: "var(--text-3)", fontSize: 13 }}>Navigate to another date or log a meal</p>
        </div>
      )}
    </div>
  );
}
