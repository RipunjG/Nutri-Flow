import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Mic, Type, ChevronLeft } from "lucide-react";
import ImageUploadTab from "../components/meals/ImageUploadTab";
import VoiceInputTab from "../components/meals/VoiceInputTab";
import TextInputTab from "../components/meals/TextInputTab";
import { useMealQueue } from "../store/mealQueueStore";

function todayStr() { return new Date().toISOString().split("T")[0]; }

const TABS = [
  { id: "image", label: "Photo", sub: "Snap or upload",  Icon: Camera },
  { id: "voice", label: "Voice", sub: "Speak your meal", Icon: Mic    },
  { id: "text",  label: "Text",  sub: "Describe it",     Icon: Type   },
] as const;

type TabId = typeof TABS[number]["id"];

export default function LogMealPage() {
  const [activeTab, setActiveTab] = useState<TabId>("text");
  const nav   = useNavigate();
  const queue = useMealQueue();

  function handleImage(file: File, contextFile?: File) {
    queue.submitImage(file, contextFile, todayStr());
    nav("/");
  }

  function handleText(text: string) {
    queue.submitText(text, todayStr());
    nav("/");
  }

  function handleVoice(transcript: string) {
    queue.submitVoice(transcript, todayStr());
    nav("/");
  }

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div style={{
        display: "flex", alignItems: "center", gap: 12,
        marginBottom: 28, animation: "fade-up 0.4s ease 0.04s both",
      }}>
        <button
          onClick={() => nav(-1)}
          aria-label="Go back"
          style={{
            width: 38, height: 38, borderRadius: "var(--r-sm)", flexShrink: 0,
            background: "var(--glass-bg)", backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)", border: "1px solid var(--glass-border)",
            color: "var(--text-2)", display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", transition: "all 0.2s ease",
          }}
        >
          <ChevronLeft size={17} />
        </button>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em" }}>Log a Meal</h1>
          <p style={{ color: "var(--text-3)", fontSize: 12, marginTop: 2 }}>
            AI analyzes in the background — you can keep using the app
          </p>
        </div>
      </div>

      {/* Input method tabs */}
      <div style={{
        display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8,
        marginBottom: 24, animation: "fade-up 0.4s ease 0.1s both",
      }}>
        {TABS.map(({ id, label, sub, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              style={{
                padding: "14px 8px", borderRadius: "var(--r-lg)",
                border: active ? "1px solid var(--indigo)" : "1px solid var(--glass-border)",
                background: active ? "var(--accent-dim)" : "var(--glass-bg)",
                backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)",
                color: active ? "var(--indigo)" : "var(--text-3)",
                display: "flex", flexDirection: "column", alignItems: "center", gap: 5,
                transition: "all 0.2s ease", cursor: "pointer",
                boxShadow: active ? "0 0 0 1px var(--indigo-glow) inset" : "none",
              }}
            >
              <Icon size={18} strokeWidth={active ? 2.5 : 1.8} />
              <span style={{ fontSize: 12, fontWeight: active ? 600 : 400 }}>{label}</span>
              <span style={{ fontSize: 10, color: active ? "var(--indigo-light)" : "var(--text-3)", opacity: 0.8 }}>
                {sub}
              </span>
            </button>
          );
        })}
      </div>

      <div style={{ animation: "fade-up 0.4s ease 0.16s both" }}>
        {activeTab === "image" && <ImageUploadTab onSubmit={handleImage} />}
        {activeTab === "voice" && <VoiceInputTab onSubmit={handleVoice} />}
        {activeTab === "text"  && <TextInputTab  onSubmit={handleText}  />}
      </div>
    </div>
  );
}
