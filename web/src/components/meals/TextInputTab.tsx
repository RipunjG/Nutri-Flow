import { useState } from "react";
import { Sparkles } from "lucide-react";

interface Props { onSubmit: (text: string) => void; }

export default function TextInputTab({ onSubmit }: Props) {
  const [text, setText] = useState("");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Describe your meal… e.g. '2 scrambled eggs, 2 slices whole wheat toast with butter, glass of orange juice'"
        rows={5}
        style={{
          background: "var(--bg-input)", border: "1px solid var(--border-default)",
          borderRadius: "var(--r-lg)", padding: "14px 16px",
          color: "var(--text-1)", fontSize: 14, resize: "vertical",
          lineHeight: 1.6, outline: "none", width: "100%",
          transition: "border-color 0.2s, box-shadow 0.2s",
          fontFamily: "inherit",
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
        onClick={() => onSubmit(text)}
        disabled={!text.trim()}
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
