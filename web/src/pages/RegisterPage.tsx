import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../api/auth";
import { useAuthStore } from "../store/authStore";
import { NutriFlowMark } from "../components/ui/NutriFlowLogo";
import WebGLBackground from "../components/ui/WebGLBackground";

const ACTIVITY_LEVELS = ["sedentary", "light", "moderate", "active", "extreme"];
const MUSCLE_GOALS    = ["maintain", "tone", "build", "max"];
const WEIGHT_GOALS    = ["lose", "maintain", "gain"];

type FormState = {
  name: string; email: string; password: string; birthday: string;
  gender: string; weight_kg: string; height_cm: string;
  activity_level: string; muscle_goal: string; weight_goal: string;
  is_pregnant: boolean; is_lactating: boolean;
};

const STEPS = [
  { label: "Create account", hint: "Your email and a password — takes 30 seconds" },
  { label: "Body metrics",   hint: "Used to calculate your personal nutrient targets" },
  { label: "Your goals",     hint: "Your activity level and body goals" },
];

const ACTIVITY_LABELS: Record<string, string> = {
  sedentary: "Sedentary (little or no exercise)",
  light:     "Light (1–2 days/week)",
  moderate:  "Moderate (3–5 days/week)",
  active:    "Active (6–7 days/week)",
  extreme:   "Extreme (twice daily or more)",
};

const MUSCLE_LABELS: Record<string, string> = {
  maintain: "Maintain",
  tone:     "Tone",
  build:    "Build",
  max:      "Maximize",
};

const WEIGHT_LABELS: Record<string, string> = {
  lose:     "Lose weight",
  maintain: "Maintain weight",
  gain:     "Gain weight",
};

const INP: React.CSSProperties = {
  background: "transparent",
  border: "none",
  borderBottom: "1px solid rgba(255,255,255,0.15)",
  color: "#ffffff",
  padding: "11px 0",
  fontSize: 15,
  outline: "none",
  width: "100%",
  fontFamily: "inherit",
  transition: "border-color 0.2s",
};

const SEL: React.CSSProperties = {
  ...INP,
  appearance: "none",
  WebkitAppearance: "none",
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='rgba(255,255,255,0.35)' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")`,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 2px center",
  cursor: "pointer",
  colorScheme: "dark",
};

const iFocus = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) =>
  (e.target.style.borderBottomColor = "#0ABF8A");
const iBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) =>
  (e.target.style.borderBottomColor = "rgba(255,255,255,0.15)");

export default function RegisterPage() {
  const [form, setForm] = useState<FormState>({
    name: "", email: "", password: "", birthday: "",
    gender: "M", weight_kg: "", height_cm: "",
    activity_level: "moderate", muscle_goal: "maintain", weight_goal: "maintain",
    is_pregnant: false, is_lactating: false,
  });
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((s) => s.setAuth);
  const nav = useNavigate();

  const set = (k: string, v: unknown) => setForm((p) => ({ ...p, [k]: v }));

  async function createAccount() {
    setError(null);
    setLoading(true);
    try {
      const { access_token, user } = await register({
        ...form,
        weight_kg: parseFloat(form.weight_kg),
        height_cm: parseFloat(form.height_cm),
      });
      setAuth(access_token, user);
      nav("/");
    } catch (err: any) {
      setError(err.response?.data?.detail ?? "Couldn't create your account. Try a different email address or check your connection.");
      setLoading(false);
    }
  }

  const advance = () => {
    if (step < 2) { setStep((s) => s + 1); setError(null); }
    else createAccount();
  };

  const back = () => { if (step > 0) { setStep((s) => s - 1); setError(null); } };

  return (
    <div style={{ minHeight: "100dvh", background: "#000000", position: "relative", zIndex: 0, overflow: "hidden" }}>
      <WebGLBackground />

      <div style={{
        position: "relative", zIndex: 10,
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 20px",
      }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 28 }}>
          <NutriFlowMark size={24} color="#ffffff" />
          <span style={{
            fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
            fontWeight: 700, fontSize: 16, color: "#ffffff", letterSpacing: "-0.025em",
          }}>
            Nutri <span style={{ color: "#0ABF8A" }}>Flow</span>
          </span>
        </div>

        {/* Glass card */}
        <div style={{
          width: "100%", maxWidth: 520,
          background: "rgba(6,8,20,0.58)",
          backdropFilter: "blur(22px) saturate(180%)",
          WebkitBackdropFilter: "blur(22px) saturate(180%)",
          border: "1px solid rgba(255,255,255,0.10)",
          boxShadow: "0 0 0 1px rgba(10,191,138,0.06) inset, 0 32px 64px rgba(0,0,0,0.55)",
          borderRadius: 20,
          padding: "36px 34px 32px",
          animation: "fade-up 0.5s ease both",
        }}>
          {/* Step progress */}
          <StepIndicator step={step} total={STEPS.length} />

          {/* Step heading */}
          <div style={{ marginBottom: 26 }}>
            <h2 style={{ color: "#ffffff", fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 4 }}>
              {STEPS[step].label}
            </h2>
            <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 13 }}>
              {STEPS[step].hint}
            </p>
          </div>

          {/* Step content: keyed so CSS slide-in fires on change */}
          <div key={step} style={{ animation: "step-slide-in 0.28s ease both" }}>
            {step === 0 && <Step1 form={form} set={set} />}
            {step === 1 && <Step2 form={form} set={set} />}
            {step === 2 && <Step3 form={form} set={set} />}
          </div>

          {error && (
            <div style={{
              background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.22)",
              borderRadius: 8, padding: "10px 14px", color: "#F87171",
              fontSize: 13, marginTop: 16, lineHeight: 1.5,
            }}>
              {error}
            </div>
          )}

          {/* Navigation */}
          <div style={{ display: "flex", gap: 10, marginTop: 28 }}>
            {step > 0 && (
              <button
                onClick={back}
                style={{
                  flex: 1, padding: "14px",
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  color: "rgba(255,255,255,0.55)", fontWeight: 600, fontSize: 14,
                  borderRadius: 10, cursor: "pointer",
                  transition: "background 0.18s",
                  fontFamily: "inherit",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.09)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.05)";
                }}
              >
                Back
              </button>
            )}
            <button
              onClick={advance}
              disabled={loading}
              style={{
                flex: step > 0 ? 2 : 1, padding: "14px",
                background: loading ? "rgba(255,255,255,0.55)" : "#ffffff",
                color: "#000000", fontWeight: 700, fontSize: 14,
                borderRadius: 10, border: "none",
                cursor: loading ? "not-allowed" : "pointer",
                transition: "background 0.18s, transform 0.1s",
                fontFamily: "inherit",
              }}
              onMouseEnter={(e) => {
                if (!loading) (e.currentTarget as HTMLButtonElement).style.background = "#e8e8e8";
              }}
              onMouseLeave={(e) => {
                if (!loading) (e.currentTarget as HTMLButtonElement).style.background = "#ffffff";
              }}
              onMouseDown={(e) => {
                if (!loading) (e.currentTarget as HTMLButtonElement).style.transform = "scale(0.98)";
              }}
              onMouseUp={(e) => {
                (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)";
              }}
            >
              {loading ? "Creating account…" : step < 2 ? "Continue →" : "Create Account"}
            </button>
          </div>

          <p style={{ marginTop: 24, color: "rgba(255,255,255,0.25)", fontSize: 13, textAlign: "center" }}>
            Already have an account?{" "}
            <Link to="/login" style={{ color: "#0ABF8A", fontWeight: 600, textDecoration: "none" }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

/* ── Step indicator ── */
function StepIndicator({ step, total }: { step: number; total: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", marginBottom: 28 }}>
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center" }}>
          <div style={{
            width: 26, height: 26, borderRadius: "50%",
            background: i < step ? "#0ABF8A" : i === step ? "rgba(10,191,138,0.12)" : "rgba(255,255,255,0.05)",
            border: i === step
              ? "1.5px solid rgba(10,191,138,0.55)"
              : i < step ? "none" : "1.5px solid rgba(255,255,255,0.1)",
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all 0.3s ease",
            fontSize: 10, fontWeight: 700,
            color: i < step ? "#000" : i === step ? "#0ABF8A" : "rgba(255,255,255,0.2)",
            flexShrink: 0,
          }}>
            {i < step ? "✓" : i + 1}
          </div>
          {i < total - 1 && (
            <div style={{
              height: 1, width: 28,
              background: i < step ? "#0ABF8A" : "rgba(255,255,255,0.08)",
              transition: "background 0.3s",
            }} />
          )}
        </div>
      ))}
      <span style={{ marginLeft: "auto", color: "rgba(255,255,255,0.22)", fontSize: 11 }}>
        {step + 1} / {total}
      </span>
    </div>
  );
}

/* ── Field helpers ── */
function FL({ children }: { children: React.ReactNode }) {
  return (
    <label style={{
      display: "block", color: "rgba(255,255,255,0.38)",
      fontSize: 11, fontWeight: 600, letterSpacing: "0.09em",
      textTransform: "uppercase", marginBottom: 2,
    }}>
      {children}
    </label>
  );
}

function FG({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <div style={{ marginBottom: 22, minWidth: 0, ...style }}>{children}</div>;
}

function Row2({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 22 }}>
      {children}
    </div>
  );
}

/* ── Step 1: Account ── */
function Step1({ form, set }: { form: FormState; set: (k: string, v: unknown) => void }) {
  return (
    <>
      <FG>
        <FL>Full Name</FL>
        <input value={form.name} onChange={(e) => set("name", e.target.value)}
          required style={INP} placeholder="Jane Smith" onFocus={iFocus} onBlur={iBlur} />
      </FG>
      <FG>
        <FL>Email</FL>
        <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)}
          required style={INP} placeholder="jane@example.com" onFocus={iFocus} onBlur={iBlur} />
      </FG>
      <FG style={{ marginBottom: 4 }}>
        <FL>Password</FL>
        <input type="password" value={form.password} onChange={(e) => set("password", e.target.value)}
          required style={INP} placeholder="Min. 8 characters" onFocus={iFocus} onBlur={iBlur} />
      </FG>
    </>
  );
}

/* ── Step 2: Body ── */
function Step2({ form, set }: { form: FormState; set: (k: string, v: unknown) => void }) {
  return (
    <>
      <Row2>
        <div style={{ minWidth: 0 }}>
          <FL>Birthday</FL>
          <input type="date" value={form.birthday} onChange={(e) => set("birthday", e.target.value)}
            required style={{ ...INP, colorScheme: "dark" }} onFocus={iFocus} onBlur={iBlur} />
        </div>
        <div style={{ minWidth: 0 }}>
          <FL>Gender</FL>
          <select value={form.gender} onChange={(e) => set("gender", e.target.value)}
            style={SEL} onFocus={iFocus} onBlur={iBlur}>
            <option value="M">Male</option>
            <option value="F">Female</option>
          </select>
        </div>
      </Row2>
      <Row2>
        <div style={{ minWidth: 0 }}>
          <FL>Weight (kg)</FL>
          <input type="number" step="0.1" value={form.weight_kg}
            onChange={(e) => set("weight_kg", e.target.value)}
            required style={INP} placeholder="70" onFocus={iFocus} onBlur={iBlur} />
        </div>
        <div style={{ minWidth: 0 }}>
          <FL>Height (cm)</FL>
          <input type="number" step="0.1" value={form.height_cm}
            onChange={(e) => set("height_cm", e.target.value)}
            required style={INP} placeholder="170" onFocus={iFocus} onBlur={iBlur} />
        </div>
      </Row2>
    </>
  );
}

/* ── Step 3: Goals ── */
function Step3({ form, set }: { form: FormState; set: (k: string, v: unknown) => void }) {
  return (
    <>
      <FG>
        <FL>Activity Level</FL>
        <select value={form.activity_level} onChange={(e) => set("activity_level", e.target.value)}
          style={SEL} onFocus={iFocus} onBlur={iBlur}>
          {ACTIVITY_LEVELS.map((l) => (
            <option key={l} value={l}>{ACTIVITY_LABELS[l] ?? l}</option>
          ))}
        </select>
      </FG>
      <Row2>
        <div style={{ minWidth: 0 }}>
          <FL>Muscle goal</FL>
          <select value={form.muscle_goal} onChange={(e) => set("muscle_goal", e.target.value)}
            style={SEL} onFocus={iFocus} onBlur={iBlur}>
            {MUSCLE_GOALS.map((g) => (
              <option key={g} value={g}>{MUSCLE_LABELS[g] ?? g}</option>
            ))}
          </select>
        </div>
        <div style={{ minWidth: 0 }}>
          <FL>Weight goal</FL>
          <select value={form.weight_goal} onChange={(e) => set("weight_goal", e.target.value)}
            style={SEL} onFocus={iFocus} onBlur={iBlur}>
            {WEIGHT_GOALS.map((g) => (
              <option key={g} value={g}>{WEIGHT_LABELS[g] ?? g}</option>
            ))}
          </select>
        </div>
      </Row2>

      {form.gender === "F" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 4 }}>
          {[
            { key: "is_pregnant",  label: "Currently pregnant" },
            { key: "is_lactating", label: "Currently lactating" },
          ].map(({ key, label }) => {
            const checked = form[key as keyof FormState] as boolean;
            return (
              <label key={key} style={{
                display: "flex", alignItems: "center", gap: 10,
                fontSize: 14, color: "rgba(255,255,255,0.5)", cursor: "pointer",
              }}>
                <div
                  onClick={() => set(key, !checked)}
                  style={{
                    width: 18, height: 18, borderRadius: 5,
                    border: checked ? "none" : "1.5px solid rgba(255,255,255,0.2)",
                    background: checked ? "#0ABF8A" : "transparent",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    transition: "all 0.18s", cursor: "pointer", flexShrink: 0,
                  }}
                >
                  {checked && (
                    <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                      <path d="M1 4l3 3 5-6" stroke="#000" strokeWidth="1.8"
                        strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                {label}
              </label>
            );
          })}
        </div>
      )}
    </>
  );
}
