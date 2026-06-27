import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Sparkles } from "lucide-react";

interface Props { onSubmit: (transcript: string) => void; }

export default function VoiceInputTab({ onSubmit }: Props) {
  const [transcript, setTranscript] = useState("");
  const [listening, setListening]   = useState(false);
  const [supported] = useState(() =>
    "SpeechRecognition" in window || "webkitSpeechRecognition" in (window as any)
  );
  const recRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => () => { recRef.current?.stop(); }, []);

  function toggleListening() {
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }
    const Rec = ((window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition) as new () => SpeechRecognition;
    const rec = new Rec();
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e) => {
      const text = Array.from(e.results).map((r) => r[0].transcript).join(" ");
      setTranscript(text);
    };
    rec.onend = () => setListening(false);
    rec.start();
    recRef.current = rec;
    setListening(true);
  }

  if (!supported) {
    return (
      <div className="glass" style={{ borderRadius: "var(--r-lg)", padding: "20px", color: "var(--text-3)" }}>
        <MicOff size={20} style={{ marginBottom: 8 }} color="var(--text-3)" />
        <p style={{ fontSize: 14 }}>
          Your browser doesn't support voice recognition. Use Chrome or Edge, or try the Text tab.
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Record button */}
      <button
        onClick={toggleListening}
        style={{
          padding: "20px 0",
          borderRadius: "var(--r-xl)", border: "none",
          background: listening
            ? "linear-gradient(135deg, #dc2626, #ef4444)"
            : "linear-gradient(135deg, var(--indigo), var(--violet))",
          color: "white", fontWeight: 700, fontSize: 16,
          display: "flex", flexDirection: "column", alignItems: "center", gap: 10,
          boxShadow: listening ? "0 4px 20px rgba(239,68,68,0.4)" : "0 4px 20px var(--indigo-glow)",
          animation: listening ? "listen-pulse 1.5s ease-in-out infinite" : "none",
          cursor: "pointer", transition: "background 0.3s ease, box-shadow 0.3s ease",
        }}
      >
        <div style={{ position: "relative" }}>
          {listening && (
            <div style={{
              position: "absolute", inset: -8, borderRadius: "50%",
              background: "rgba(255,255,255,0.15)",
              animation: "pulse-ring 1.5s ease-in-out infinite",
            }} />
          )}
          <Mic size={28} strokeWidth={2.5} />
        </div>
        {listening ? "Tap to Stop Recording" : "Tap to Start Recording"}
      </button>

      {/* Live indicator */}
      {listening && (
        <div style={{
          display: "flex", alignItems: "center", gap: 8, padding: "8px 14px",
          background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)",
          borderRadius: "var(--r-md)", animation: "fade-in 0.3s ease",
        }}>
          <div style={{
            width: 8, height: 8, borderRadius: "50%", background: "var(--danger)",
            animation: "pulse-ring 1s ease-in-out infinite",
          }} />
          <span style={{ color: "var(--danger)", fontSize: 13, fontWeight: 600 }}>Listening…</span>
        </div>
      )}

      {/* Transcript */}
      <textarea
        value={transcript}
        onChange={(e) => setTranscript(e.target.value)}
        placeholder="Your spoken description will appear here… or type to edit."
        rows={4}
        style={{
          background: "var(--bg-input)", border: "1px solid var(--border-default)",
          borderRadius: "var(--r-lg)", padding: "14px 16px",
          color: "var(--text-1)", fontSize: 14, resize: "vertical",
          lineHeight: 1.6, outline: "none", width: "100%", fontFamily: "inherit",
          transition: "border-color 0.2s, box-shadow 0.2s",
        }}
        onFocus={(e) => {
          e.target.style.borderColor = "var(--indigo)";
          e.target.style.boxShadow = "0 0 0 3px var(--indigo-glow)";
        }}
        onBlur={(e) => {
          e.target.style.borderColor = "var(--border-default)";
          e.target.style.boxShadow = "none";
        }}
      />

      <button
        onClick={() => onSubmit(transcript)}
        disabled={!transcript.trim() || listening}
        className="btn-glow"
        style={{
          padding: "14px", fontSize: 15, borderRadius: "var(--r-md)",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        }}
      >
        <Sparkles size={16} strokeWidth={2.5} />
        Log Meal
      </button>
    </div>
  );
}
