import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, FlaskConical, X } from "lucide-react";
import { getOverrides, createOverride, deleteOverride } from "../api/overrides";
import { NUTRIENT_KEYS } from "../utils/nutrientKeys";

function todayStr() { return new Date().toISOString().split("T")[0]; }

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="section-eyebrow" style={{ display: "block", marginBottom: 5 }}>
      {children}
    </span>
  );
}

export default function OverridesPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    nutrient_key: NUTRIENT_KEYS[2],
    source: "", multiplier: "1.5", offset_value: "0",
    start_date: todayStr(), end_date: "",
  });

  const { data: overrides = [] } = useQuery({
    queryKey: ["overrides"],
    queryFn:  getOverrides,
  });

  const { mutate: addOverride, isPending } = useMutation({
    mutationFn: createOverride,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["overrides"] });
      setShowForm(false);
      setForm({ nutrient_key: NUTRIENT_KEYS[2], source: "", multiplier: "1.5", offset_value: "0", start_date: todayStr(), end_date: "" });
    },
  });

  const { mutate: removeOverride } = useMutation({
    mutationFn: deleteOverride,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["overrides"] }),
  });

  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const inp: React.CSSProperties = {
    background: "var(--bg-input)", border: "1px solid var(--border-default)",
    borderRadius: "var(--r-sm)", padding: "9px 12px", color: "var(--text-1)",
    fontSize: 13, width: "100%", outline: "none", fontFamily: "inherit",
    transition: "border-color 0.2s, box-shadow 0.2s",
  };

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "flex-start",
        marginBottom: 8, animation: "fade-up 0.4s ease 0.05s both",
      }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>Lab Overrides</h1>
          <p style={{ color: "var(--text-3)", fontSize: 12, marginTop: 4 }}>
            Adjust targets based on lab results or doctor advice
          </p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          style={{
            background: showForm ? "var(--glass-bg)" : "linear-gradient(135deg, var(--indigo), var(--violet))",
            border: showForm ? "1px solid var(--glass-border)" : "none",
            backdropFilter: showForm ? "blur(12px)" : "none",
            color: "white", borderRadius: "var(--r-md)", padding: "8px 14px",
            fontWeight: 600, fontSize: 12, cursor: "pointer",
            display: "flex", alignItems: "center", gap: 5,
            boxShadow: showForm ? "none" : "0 4px 16px var(--indigo-glow)",
            transition: "all 0.2s ease", flexShrink: 0,
            letterSpacing: "0.01em",
          }}
        >
          {showForm ? <X size={14} /> : <Plus size={14} />}
          {showForm ? "Cancel" : "Add Override"}
        </button>
      </div>

      {/* Add form */}
      {showForm && (
        <div className="glass" style={{
          borderRadius: "var(--r-xl)", padding: "22px",
          marginBottom: 20, marginTop: 16,
          animation: "fade-up 0.3s ease forwards",
        }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 18, letterSpacing: "-0.01em" }}>New Override</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <FieldLabel>Nutrient</FieldLabel>
              <select value={form.nutrient_key} onChange={(e) => set("nutrient_key", e.target.value)} style={inp}>
                {NUTRIENT_KEYS.map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
            </div>
            <div>
              <FieldLabel>Reason / Source *</FieldLabel>
              <input
                placeholder="e.g. Blood test showed Vitamin D deficiency"
                value={form.source} onChange={(e) => set("source", e.target.value)} style={inp}
              />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div>
                <FieldLabel>Target multiplier (1.5 = +50%)</FieldLabel>
                <input type="number" step="0.1" min="1" value={form.multiplier}
                  onChange={(e) => set("multiplier", e.target.value)} style={inp} />
              </div>
              <div>
                <FieldLabel>Fixed amount to add</FieldLabel>
                <input type="number" step="0.1" value={form.offset_value}
                  onChange={(e) => set("offset_value", e.target.value)} style={inp} />
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div>
                <FieldLabel>Start Date *</FieldLabel>
                <input type="date" value={form.start_date} onChange={(e) => set("start_date", e.target.value)} style={inp} />
              </div>
              <div>
                <FieldLabel>End Date (optional)</FieldLabel>
                <input type="date" value={form.end_date} onChange={(e) => set("end_date", e.target.value)} style={inp} />
              </div>
            </div>
            <button
              onClick={() => addOverride({
                nutrient_key: form.nutrient_key, source: form.source,
                multiplier: parseFloat(form.multiplier),
                offset_value: parseFloat(form.offset_value),
                start_date: form.start_date,
                end_date: form.end_date || undefined,
              })}
              disabled={!form.source || isPending}
              className="btn-glow"
              style={{ padding: "11px", borderRadius: "var(--r-md)", fontSize: 13, marginTop: 2 }}
            >
              {isPending ? "Saving…" : "Save Override"}
            </button>
          </div>
        </div>
      )}

      {/* Empty state */}
      {overrides.length === 0 && !showForm && (
        <div style={{
          textAlign: "center", padding: "52px 20px",
          animation: "fade-in 0.4s ease 0.2s both",
        }}>
          <div style={{
            width: 56, height: 56, borderRadius: "var(--r-xl)", margin: "0 auto 16px",
            background: "var(--accent-dim)",
            border: "1px solid var(--border-default)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <FlaskConical size={22} color="var(--indigo)" />
          </div>
          <p style={{ color: "var(--text-2)", fontWeight: 600, marginBottom: 5, fontSize: 14 }}>No lab overrides yet</p>
          <p style={{ color: "var(--text-3)", fontSize: 12, lineHeight: 1.6 }}>
            Add one when a doctor or lab test requires<br />adjusted nutrient targets
          </p>
        </div>
      )}

      {/* Overrides list */}
      <div className="stagger" style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: overrides.length > 0 ? 16 : 0 }}>
        {overrides.map((ov) => (
          <div key={ov.id} className="glass" style={{
            borderRadius: "var(--r-lg)", padding: "14px",
            display: "flex", alignItems: "center", gap: 12,
          }}>
            <div style={{
              width: 38, height: 38, borderRadius: "var(--r-sm)", flexShrink: 0,
              background: "var(--accent-dim)",
              border: "1px solid rgba(10,191,138,0.18)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <FlaskConical size={16} color="var(--indigo)" />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontWeight: 600, fontSize: 13, color: "var(--text-1)", marginBottom: 2 }}>
                {ov.nutrient_key}
              </p>
              <p style={{ color: "var(--text-3)", fontSize: 11, marginBottom: 6, lineHeight: 1.4 }}>{ov.source}</p>
              <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                <span style={{
                  background: "var(--bg-hover)", border: "1px solid var(--border-faint)",
                  borderRadius: "var(--r-full)",
                  padding: "2px 8px", fontSize: 10, color: "var(--text-2)", fontWeight: 500,
                }}>
                  ×{ov.multiplier}{ov.offset_value !== 0 ? ` + ${ov.offset_value}` : ""}
                </span>
                <span style={{
                  background: "var(--bg-hover)", border: "1px solid var(--border-faint)",
                  borderRadius: "var(--r-full)",
                  padding: "2px 8px", fontSize: 10, color: "var(--text-2)", fontWeight: 500,
                }}>
                  {ov.start_date} → {ov.end_date ?? "∞"}
                </span>
                {!ov.is_active && (
                  <span style={{
                    background: "rgba(239,68,68,0.08)", color: "var(--danger)",
                    border: "1px solid rgba(239,68,68,0.20)",
                    borderRadius: "var(--r-full)", padding: "2px 8px", fontSize: 10, fontWeight: 600,
                  }}>
                    Inactive
                  </span>
                )}
              </div>
            </div>
            <button
              onClick={() => { if (window.confirm(`Remove the override for ${ov.nutrient_key}?`)) removeOverride(ov.id); }}
              aria-label="Delete override"
              className="btn-icon-danger"
              style={{ width: 36, height: 36 }}
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
