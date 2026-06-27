import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api/auth";
import { useAuthStore } from "../store/authStore";
import { NutriFlowMark } from "../components/ui/NutriFlowLogo";
import WebGLBackground from "../components/ui/WebGLBackground";

const INP: React.CSSProperties = {
  background: "transparent",
  border: "none",
  borderBottom: "1px solid rgba(255,255,255,0.15)",
  color: "#ffffff",
  padding: "12px 0",
  fontSize: 15,
  outline: "none",
  width: "100%",
  fontFamily: "inherit",
  transition: "border-color 0.2s",
};

const onFocus = (e: React.FocusEvent<HTMLInputElement>) =>
  (e.target.style.borderBottomColor = "#0ABF8A");
const onBlur = (e: React.FocusEvent<HTMLInputElement>) =>
  (e.target.style.borderBottomColor = "rgba(255,255,255,0.15)");

const FEATURES = [
  { num: "33", sub: "Nutrients\nTracked", accent: "#3B82F6" },
  { num: "AI", sub: "Powered\nAnalysis", accent: "#A855F7" },
  { num: "USDA", sub: "Lab Verified\nData", accent: "#10B981" },
];

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [wide, setWide] = useState(() => window.innerWidth >= 900);
  const setAuth = useAuthStore((s) => s.setAuth);
  const nav = useNavigate();

  useEffect(() => {
    const h = () => setWide(window.innerWidth >= 900);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { access_token, user } = await login(email, password);
      setAuth(access_token, user);
      nav("/");
    } catch (err: any) {
      setError(err.response?.data?.detail ?? "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100dvh", background: "#000000", position: "relative", zIndex: 0, overflow: "hidden" }}>
      <WebGLBackground />

      <div style={{
        position: "relative", zIndex: 10,
        minHeight: "100dvh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: wide ? "40px 48px" : "32px 20px",
      }}>
        {wide ? (
          <div style={{
            width: "100%", maxWidth: 1060,
            display: "grid",
            gridTemplateColumns: "1fr 420px",
            gap: 72,
            alignItems: "center",
          }}>
            {/* ── Left: Brand ── */}
            <div style={{ animation: "fade-up 0.6s ease both" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 36 }}>
                <NutriFlowMark size={28} color="#ffffff" />
                <span style={{
                  fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
                  fontWeight: 700, fontSize: 18,
                  letterSpacing: "-0.025em", color: "#ffffff", lineHeight: 1,
                }}>
                  Nutri <span style={{ color: "#0ABF8A" }}>Flow</span>
                </span>
              </div>

              <h1 style={{
                fontFamily: "'Instrument Serif', Georgia, serif",
                fontStyle: "italic",
                fontSize: "clamp(40px, 4.2vw, 66px)",
                fontWeight: 400,
                lineHeight: 1.08,
                letterSpacing: "-0.03em",
                background: "linear-gradient(135deg, #ffffff 0%, #ffffff 38%, #0ABF8A 68%, #818CF8 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                marginBottom: 44,
              }}>
                Track what<br />your body<br />actually needs.
              </h1>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 14 }}>
                {FEATURES.map((f) => <BentoCard key={f.num} {...f} />)}
              </div>

              <div style={{
                background: "rgba(6,8,20,0.45)",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: 12, padding: "18px 20px",
              }}>
                <p style={{ fontSize: 13, color: "rgba(255,255,255,0.35)", lineHeight: 1.7, fontStyle: "italic" }}>
                  "Precision nutrition — 33 micronutrients, personalized daily targets, powered by USDA lab data and AI."
                </p>
              </div>
            </div>

            {/* ── Right: Form ── */}
            <div style={{ animation: "fade-up 0.6s ease 0.1s both" }}>
              <GlassCard>
                <div style={{ marginBottom: 30 }}>
                  <h2 style={{ color: "#ffffff", fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 5 }}>
                    Welcome back
                  </h2>
                  <p style={{ color: "rgba(255,255,255,0.32)", fontSize: 14 }}>
                    Sign in to view your nutrition dashboard
                  </p>
                </div>
                <LoginForm
                  email={email} setEmail={setEmail}
                  password={password} setPassword={setPassword}
                  error={error} loading={loading} onSubmit={submit}
                />
              </GlassCard>
            </div>
          </div>
        ) : (
          /* ── Mobile ── */
          <div style={{ width: "100%", maxWidth: 440, animation: "fade-up 0.5s ease both" }}>
            <div style={{ textAlign: "center", marginBottom: 28 }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <NutriFlowMark size={24} color="#ffffff" />
                <span style={{
                  fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
                  fontWeight: 700, fontSize: 16, color: "#ffffff", letterSpacing: "-0.02em",
                }}>
                  Nutri <span style={{ color: "#0ABF8A" }}>Flow</span>
                </span>
              </div>
              <h2 style={{
                fontFamily: "'Instrument Serif', Georgia, serif",
                fontStyle: "italic", fontSize: 28, fontWeight: 400,
                background: "linear-gradient(135deg, #ffffff 30%, #0ABF8A 80%)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
                marginTop: 16, marginBottom: 0, lineHeight: 1.2,
              }}>
                Track what your<br />body needs.
              </h2>
            </div>
            <GlassCard>
              <div style={{ marginBottom: 28 }}>
                <h2 style={{ color: "#ffffff", fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 4 }}>
                  Welcome back
                </h2>
                <p style={{ color: "rgba(255,255,255,0.32)", fontSize: 13 }}>
                  Sign in to view your nutrition dashboard
                </p>
              </div>
              <LoginForm
                email={email} setEmail={setEmail}
                password={password} setPassword={setPassword}
                error={error} loading={loading} onSubmit={submit}
              />
            </GlassCard>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Shared sub-components ── */

function BentoCard({ num, sub, accent }: { num: string; sub: string; accent: string }) {
  return (
    <div
      style={{
        background: "rgba(6,8,20,0.50)",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        border: "1px solid rgba(255,255,255,0.07)",
        borderTop: `2px solid ${accent}`,
        borderRadius: 12, padding: "16px 14px",
        transition: "background 0.2s, transform 0.2s",
        cursor: "default",
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLDivElement;
        el.style.background = "rgba(6,8,20,0.75)";
        el.style.transform = "scale(1.02) translateY(-1px)";
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLDivElement;
        el.style.background = "rgba(6,8,20,0.50)";
        el.style.transform = "scale(1) translateY(0)";
      }}
    >
      <div style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: num.length > 2 ? 15 : 22, fontWeight: 700,
        color: accent, marginBottom: 5, letterSpacing: "-0.01em",
      }}>
        {num}
      </div>
      <div style={{ fontSize: 11, color: "rgba(255,255,255,0.38)", lineHeight: 1.5, whiteSpace: "pre-line" }}>
        {sub}
      </div>
    </div>
  );
}

function GlassCard({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      background: "rgba(6,8,20,0.55)",
      backdropFilter: "blur(22px) saturate(180%)",
      WebkitBackdropFilter: "blur(22px) saturate(180%)",
      border: "1px solid rgba(255,255,255,0.10)",
      boxShadow: "0 0 0 1px rgba(10,191,138,0.06) inset, 0 32px 64px rgba(0,0,0,0.55)",
      borderRadius: 20, padding: "38px 34px",
    }}>
      {children}
    </div>
  );
}

interface FormProps {
  email: string; setEmail: (v: string) => void;
  password: string; setPassword: (v: string) => void;
  error: string | null; loading: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

function LoginForm({ email, setEmail, password, setPassword, error, loading, onSubmit }: FormProps) {
  return (
    <form onSubmit={onSubmit}>
      <div style={{ marginBottom: 26 }}>
        <FieldLabel>Email</FieldLabel>
        <input
          type="email" value={email} required
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          style={INP} onFocus={onFocus} onBlur={onBlur}
        />
      </div>
      <div style={{ marginBottom: 32 }}>
        <FieldLabel>Password</FieldLabel>
        <input
          type="password" value={password} required
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          style={INP} onFocus={onFocus} onBlur={onBlur}
        />
      </div>
      {error && (
        <div style={{
          background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.22)",
          borderRadius: 8, padding: "10px 14px", color: "#F87171",
          fontSize: 13, marginBottom: 18, lineHeight: 1.5,
        }}>
          {error}
        </div>
      )}
      <WhiteBtn disabled={loading}>
        {loading ? "Signing in…" : "Sign In"}
      </WhiteBtn>
      <p style={{ marginTop: 26, color: "rgba(255,255,255,0.25)", fontSize: 13, textAlign: "center" }}>
        New to Nutri Flow?{" "}
        <Link to="/register" style={{ color: "#0ABF8A", fontWeight: 600, textDecoration: "none" }}>
          Create account
        </Link>
      </p>
    </form>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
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

function WhiteBtn({ disabled, children }: { disabled: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={disabled}
      style={{
        width: "100%", padding: "15px",
        background: disabled ? "rgba(255,255,255,0.55)" : "#ffffff",
        color: "#000000", fontWeight: 700, fontSize: 15,
        borderRadius: 10, border: "none",
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "background 0.18s, transform 0.1s",
        letterSpacing: "0.01em",
      }}
      onMouseEnter={(e) => {
        if (!disabled) (e.currentTarget as HTMLButtonElement).style.background = "#e8e8e8";
      }}
      onMouseLeave={(e) => {
        if (!disabled) (e.currentTarget as HTMLButtonElement).style.background = "#ffffff";
      }}
      onMouseDown={(e) => {
        if (!disabled) (e.currentTarget as HTMLButtonElement).style.transform = "scale(0.98)";
      }}
      onMouseUp={(e) => {
        (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)";
      }}
    >
      {children}
    </button>
  );
}
