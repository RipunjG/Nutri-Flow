import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { User, Mail, Calendar, CheckCircle, LogOut } from "lucide-react";
import { updateMe } from "../api/auth";
import { useAuthStore } from "../store/authStore";
import TiltCard from "../components/ui/TiltCard";

const ACTIVITY_LEVELS = ["sedentary", "light", "moderate", "active", "extreme"];
const MUSCLE_GOALS    = ["maintain", "tone", "build", "max"];
const WEIGHT_GOALS    = ["lose", "maintain", "gain"];

const ACTIVITY_LABELS: Record<string, string> = {
  sedentary: "Sedentary (little or no exercise)",
  light:     "Light (1–2 days/week)",
  moderate:  "Moderate (3–5 days/week)",
  active:    "Active (6–7 days/week)",
  extreme:   "Extreme (twice daily or more)",
};
const MUSCLE_LABELS: Record<string, string> = {
  maintain: "Maintain", tone: "Tone", build: "Build", max: "Maximize",
};
const WEIGHT_LABELS: Record<string, string> = {
  lose: "Lose weight", maintain: "Maintain weight", gain: "Gain weight",
};

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="section-eyebrow" style={{ display: "block", marginBottom: 5 }}>
      {children}
    </span>
  );
}

function SectionDivider({ title }: { title: string }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 10,
      margin: "18px 0 14px",
    }}>
      <span className="section-eyebrow">{title}</span>
      <div style={{ flex: 1, height: 1, background: "var(--border-faint)" }} />
    </div>
  );
}

export default function ProfilePage() {
  const { user, setAuth, token, logout } = useAuthStore();
  const qc = useQueryClient();
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({
    name:           user?.name ?? "",
    weight_kg:      user?.weight_kg ?? 0,
    height_cm:      user?.height_cm ?? 0,
    activity_level: user?.activity_level ?? "moderate",
    muscle_goal:    user?.muscle_goal ?? "maintain",
    weight_goal:    user?.weight_goal ?? "maintain",
    is_pregnant:    user?.is_pregnant ?? false,
    is_lactating:   user?.is_lactating ?? false,
  });

  const { mutate: save, isPending } = useMutation({
    mutationFn: () => updateMe(form),
    onSuccess: (updated) => {
      if (token) setAuth(token, updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
      qc.invalidateQueries({ queryKey: ["daily"] });
    },
  });

  if (!user) return null;

  const set = (k: string, v: unknown) => setForm((p) => ({ ...p, [k]: v }));

  const inp: React.CSSProperties = {
    background: "var(--bg-input)", border: "1px solid var(--border-default)",
    borderRadius: "var(--r-sm)", padding: "9px 12px", color: "var(--text-1)",
    fontSize: 13, width: "100%", outline: "none", fontFamily: "inherit",
    transition: "border-color 0.2s, box-shadow 0.2s",
  };

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div style={{ marginBottom: 24, animation: "fade-up 0.4s ease 0.05s both" }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>Profile</h1>
        <p style={{ color: "var(--text-3)", fontSize: 12, marginTop: 4 }}>
          Keep your measurements up to date for accurate targets
        </p>
      </div>

      {/* Avatar + account info */}
      <TiltCard
        className="glass"
        style={{
          borderRadius: "var(--r-xl)", padding: "20px",
          marginBottom: 16, animation: "fade-up 0.4s ease 0.1s both",
          display: "flex", alignItems: "center", gap: 14,
        }}
        intensity={4}
      >
        <div style={{
          width: 54, height: 54, borderRadius: "50%", flexShrink: 0,
          background: "linear-gradient(135deg, var(--indigo), var(--violet))",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 4px 16px var(--indigo-glow)",
        }}>
          <User size={22} color="white" strokeWidth={2} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontWeight: 700, fontSize: 16, letterSpacing: "-0.01em" }}>{user.name}</p>
          <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 4 }}>
            <Mail size={11} color="var(--text-3)" />
            <span style={{ color: "var(--text-3)", fontSize: 12 }}>{user.email}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 3 }}>
            <Calendar size={11} color="var(--text-3)" />
            <span style={{ color: "var(--text-3)", fontSize: 11 }}>
              Member since {new Date(user.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            </span>
          </div>
        </div>
      </TiltCard>

      {/* Edit form */}
      <TiltCard
        className="glass"
        style={{
          borderRadius: "var(--r-xl)", padding: "20px",
          marginBottom: 16, animation: "fade-up 0.4s ease 0.16s both",
        }}
        intensity={3}
        disabled
      >
        <h2 style={{ fontSize: 14, fontWeight: 700, letterSpacing: "-0.01em" }}>Health Profile</h2>

        <SectionDivider title="Personal info" />

        <div style={{ marginBottom: 12 }}>
          <FieldLabel>Name</FieldLabel>
          <input value={form.name} onChange={(e) => set("name", e.target.value)} style={inp} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 4 }}>
          <div>
            <FieldLabel>Weight (kg)</FieldLabel>
            <input type="number" step="0.1" value={form.weight_kg}
              onChange={(e) => set("weight_kg", parseFloat(e.target.value))} style={inp} />
          </div>
          <div>
            <FieldLabel>Height (cm)</FieldLabel>
            <input type="number" step="0.1" value={form.height_cm}
              onChange={(e) => set("height_cm", parseFloat(e.target.value))} style={inp} />
          </div>
        </div>

        <SectionDivider title="Goals & Activity" />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 4 }}>
          <div>
            <FieldLabel>Activity Level</FieldLabel>
            <select value={form.activity_level} onChange={(e) => set("activity_level", e.target.value)} style={inp}>
              {ACTIVITY_LEVELS.map((l) => <option key={l} value={l}>{ACTIVITY_LABELS[l] ?? l}</option>)}
            </select>
          </div>
          <div>
            <FieldLabel>Muscle goal</FieldLabel>
            <select value={form.muscle_goal} onChange={(e) => set("muscle_goal", e.target.value)} style={inp}>
              {MUSCLE_GOALS.map((g) => <option key={g} value={g}>{MUSCLE_LABELS[g] ?? g}</option>)}
            </select>
          </div>
          <div>
            <FieldLabel>Weight goal</FieldLabel>
            <select value={form.weight_goal} onChange={(e) => set("weight_goal", e.target.value)} style={inp}>
              {WEIGHT_GOALS.map((g) => <option key={g} value={g}>{WEIGHT_LABELS[g] ?? g}</option>)}
            </select>
          </div>
        </div>

        {user.gender === "F" && (
          <>
            <SectionDivider title="Health Status" />
            <div style={{ display: "flex", gap: 20, marginBottom: 4 }}>
              {[
                { key: "is_pregnant", label: "Currently pregnant" },
                { key: "is_lactating", label: "Currently lactating" },
              ].map(({ key, label }) => (
                <label key={key} style={{
                  display: "flex", alignItems: "center", gap: 8,
                  fontSize: 13, color: "var(--text-2)", cursor: "pointer",
                }}>
                  <input
                    type="checkbox"
                    checked={form[key as keyof typeof form] as boolean}
                    onChange={(e) => set(key, e.target.checked)}
                    style={{ accentColor: "var(--indigo)", width: 15, height: 15 }}
                  />
                  {label}
                </label>
              ))}
            </div>
          </>
        )}

        <div style={{ borderTop: "1px solid var(--border-faint)", marginTop: 18, paddingTop: 18 }}>
          <button
            onClick={() => save()}
            disabled={isPending}
            className="btn-glow"
            style={{
              width: "100%", padding: "12px", borderRadius: "var(--r-md)", fontSize: 13,
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              background: saved
                ? "linear-gradient(135deg, var(--success), #15803d)"
                : undefined,
            }}
          >
            {saved ? (
              <><CheckCircle size={15} /> Saved</>
            ) : isPending ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </TiltCard>

      {/* Sign out */}
      <button
        onClick={logout}
        style={{
          width: "100%", padding: "12px",
          background: "rgba(239,68,68,0.07)",
          border: "1px solid rgba(239,68,68,0.20)",
          borderRadius: "var(--r-lg)",
          color: "var(--danger)", fontWeight: 600, fontSize: 13,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
          cursor: "pointer", transition: "all 0.2s ease",
          animation: "fade-up 0.4s ease 0.22s both",
          letterSpacing: "0.01em",
        }}
      >
        <LogOut size={15} />
        Sign Out
      </button>
    </div>
  );
}
