import { useState } from "react";
import { Sparkles, ChevronDown, ChevronUp, Send } from "lucide-react";
import { getSuggestions, type SuggestionResult } from "../../api/suggestions";

interface Props { date: string; }

export default function SuggestionPanel({ date }: Props) {
  const [open, setOpen]       = useState(false);
  const [result, setResult]   = useState<SuggestionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(false);
  const [filter, setFilter]   = useState("");

  async function load() {
    setLoading(true);
    setError(false);
    try {
      const data = await getSuggestions(date, filter || undefined);
      setResult(data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="glass" style={{ borderRadius: "var(--r-xl)", overflow: "hidden" }}>
      {/* Toggle header */}
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          width: "100%", padding: "16px 20px",
          background: "transparent", border: "none",
          display: "flex", justifyContent: "space-between", alignItems: "center",
          cursor: "pointer",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: "var(--r-sm)",
            background: "linear-gradient(135deg, var(--indigo), var(--violet))",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 2px 8px var(--indigo-glow)",
          }}>
            <Sparkles size={15} color="white" strokeWidth={2.5} />
          </div>
          <div style={{ textAlign: "left" }}>
            <p style={{ fontWeight: 700, fontSize: 14 }}>AI Food Suggestions</p>
            <p style={{ color: "var(--text-3)", fontSize: 12, marginTop: 1 }}>
              Get personalized food recommendations
            </p>
          </div>
        </div>
        <div style={{ color: "var(--text-3)" }}>
          {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </button>

      {/* Content */}
      {open && (
        <div style={{
          borderTop: "1px solid var(--border-faint)",
          padding: "20px",
          animation: "fade-up 0.3s ease forwards",
        }}>
          {/* Filter input */}
          <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
            <input
              placeholder="Dietary filter (e.g. vegetarian, gluten-free)"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="glass-input"
              style={{ fontSize: 13 }}
            />
            <button
              onClick={load}
              disabled={loading}
              aria-label="Get food suggestions"
              style={{
                flexShrink: 0, padding: "0 16px",
                background: "linear-gradient(135deg, var(--indigo), var(--violet))",
                border: "none", borderRadius: "var(--r-md)",
                color: "white", fontWeight: 600, fontSize: 13,
                display: "flex", alignItems: "center", gap: 6,
                boxShadow: "0 2px 12px var(--indigo-glow)",
                opacity: loading ? 0.7 : 1,
                transition: "opacity 0.2s ease",
              }}
            >
              {loading ? (
                <div style={{
                  width: 14, height: 14, borderRadius: "50%",
                  border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white",
                  animation: "spin 0.7s linear infinite",
                }} />
              ) : (
                <Send size={14} />
              )}
            </button>
          </div>

          {/* Results */}
          {result && (
            <div>
              {result.suggestions.length === 0 ? (
                <div style={{ textAlign: "center", padding: "24px 0" }}>
                  <div style={{ fontSize: 36, marginBottom: 8 }}>🎉</div>
                  <p style={{ color: "var(--success)", fontWeight: 600, fontSize: 14 }}>
                    You've hit your targets for today!
                  </p>
                </div>
              ) : (
                <div className="stagger" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {result.suggestions.map((s, i) => (
                    <div key={i} style={{
                      background: "var(--bg-elevated)",
                      borderRadius: "var(--r-lg)", padding: "14px 16px",
                      border: "1px solid var(--border-faint)",
                    }}>
                      <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 6 }}>
                        <div style={{
                          width: 28, height: 28, borderRadius: "var(--r-sm)", flexShrink: 0,
                          background: "var(--bg-hover)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          marginTop: 1,
                        }}>
                          <Sparkles size={13} color="var(--indigo)" />
                        </div>
                        <p style={{ fontWeight: 700, color: "var(--text-1)", fontSize: 14 }}>{s.food}</p>
                      </div>
                      <p style={{ color: "var(--text-2)", fontSize: 13, lineHeight: 1.5, marginBottom: 10, marginLeft: 38 }}>
                        {s.notes}
                      </p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginLeft: 38 }}>
                        {s.nutrients_addressed.map((n) => (
                          <span key={n} style={{
                            background: "var(--bg-hover)", color: "var(--indigo)",
                            fontSize: 11, padding: "2px 8px",
                            borderRadius: "var(--r-full)", fontWeight: 500,
                            border: "1px solid var(--border-default)",
                          }}>
                            {n.replace("Target ", "").replace(/ \(.*\)$/, "")}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {error && (
            <p style={{ color: "var(--danger)", fontSize: 13, textAlign: "center" }}>
              Couldn't load suggestions. Check your connection and try again.
            </p>
          )}

          {!result && !loading && !error && (
            <p style={{ color: "var(--text-3)", fontSize: 13, textAlign: "center" }}>
              Tap the arrow to get food suggestions based on your nutrition gaps today.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
