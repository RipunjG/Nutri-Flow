import { useState } from "react";
import { CheckCircle, ShieldCheck, AlertTriangle, Pencil } from "lucide-react";
import { NUTRIENT_KEYS } from "../../utils/nutrientKeys";

interface Props {
  description: string;
  nutrients: Record<string, number>;
  uncertaintyPercent?: number;
  onConfirm: (nutrients: Record<string, number>, name: string) => void;
  onCancel: () => void;
}

function uncertaintyColor(pct: number): string {
  if (pct <= 15) return "var(--success)";
  if (pct <= 30) return "var(--warning)";
  return "var(--danger)";
}
function uncertaintyBg(pct: number): string {
  if (pct <= 15) return "rgba(34,197,94,0.1)";
  if (pct <= 30) return "rgba(245,158,11,0.1)";
  return "rgba(239,68,68,0.1)";
}

export default function NutrientPreviewCard({ description, nutrients, uncertaintyPercent, onConfirm, onCancel }: Props) {
  const [edited, setEdited] = useState<Record<string, number>>({ ...nutrients });
  const [name, setName]     = useState(description.slice(0, 60));

  const nonZero = NUTRIENT_KEYS.filter((k) => edited[k] > 0);
  const isUSDA  = uncertaintyPercent === 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Verification badge */}
      {isUSDA ? (
        <div style={{
          display: "flex", alignItems: "center", gap: 8, padding: "10px 14px",
          background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.25)",
          borderRadius: "var(--r-md)",
        }}>
          <ShieldCheck size={16} color="var(--success)" />
          <span style={{ color: "var(--success)", fontSize: 13, fontWeight: 600 }}>
            USDA verified — lab-measured nutrition data
          </span>
        </div>
      ) : uncertaintyPercent !== undefined && (
        <div style={{
          display: "flex", alignItems: "center", gap: 8, padding: "10px 14px",
          background: uncertaintyBg(uncertaintyPercent),
          border: `1px solid ${uncertaintyColor(uncertaintyPercent)}40`,
          borderRadius: "var(--r-md)",
        }}>
          <AlertTriangle size={16} color={uncertaintyColor(uncertaintyPercent)} />
          <span style={{ color: uncertaintyColor(uncertaintyPercent), fontSize: 13, fontWeight: 600 }}>
            ±{uncertaintyPercent}% AI estimate — review before saving
          </span>
        </div>
      )}

      {/* AI description */}
      <div className="glass" style={{ borderRadius: "var(--r-lg)", padding: "14px 16px" }}>
        <p style={{ color: "var(--text-3)", fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 4 }}>
          What was detected
        </p>
        <p style={{ color: "var(--text-2)", fontSize: 13, lineHeight: 1.5 }}>{description}</p>
      </div>

      {/* Meal name */}
      <div>
        <label style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
          <Pencil size={12} color="var(--text-3)" />
          <span style={{ fontSize: 12, fontWeight: 500, color: "var(--text-3)" }}>Meal Name</span>
        </label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="glass-input"
          style={{ fontSize: 14 }}
          placeholder="Give this meal a name…"
        />
      </div>

      {/* Nutrients */}
      <div className="glass" style={{ borderRadius: "var(--r-lg)", padding: "16px", maxHeight: 340, overflowY: "auto" }}>
        <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-3)", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 14 }}>
          Nutrient Values
        </p>
        {nonZero.length === 0 ? (
          <p style={{ color: "var(--text-3)", fontSize: 13 }}>
            No nutrients detected. Try describing your meal more specifically.
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {nonZero.map((key) => (
              <div key={key} style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "4px 0", borderBottom: "1px solid var(--border-faint)",
              }}>
                <span style={{ fontSize: 13, color: "var(--text-2)", flex: 1 }}>{key}</span>
                <input
                  type="number" min={0}
                  value={edited[key] ?? 0}
                  onChange={(e) => setEdited((p) => ({ ...p, [key]: parseFloat(e.target.value) || 0 }))}
                  style={{
                    width: 80, textAlign: "right",
                    background: "var(--bg-input)", border: "1px solid var(--border-default)",
                    borderRadius: "var(--r-xs)", padding: "4px 8px",
                    color: "var(--text-1)", fontSize: 13, outline: "none",
                    fontVariantNumeric: "tabular-nums",
                  }}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={onCancel} style={{
          padding: "12px 18px",
          background: "var(--glass-bg)", backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          border: "1px solid var(--glass-border)",
          color: "var(--text-2)", borderRadius: "var(--r-md)",
          fontWeight: 600, fontSize: 14, cursor: "pointer",
        }}>
          Try again
        </button>
        <button
          onClick={() => onConfirm(edited, name)}
          className="btn-glow"
          style={{
            flex: 1, padding: "12px",
            borderRadius: "var(--r-md)", fontSize: 14,
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          }}
        >
          <CheckCircle size={16} />
          Save Meal
        </button>
      </div>
    </div>
  );
}
