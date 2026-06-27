import { useRef, useState } from "react";
import { Camera, Upload, X, Tag, Sparkles } from "lucide-react";

interface Props { onSubmit: (file: File, contextFile?: File) => void; }

export default function ImageUploadTab({ onSubmit }: Props) {
  const [file, setFile]                     = useState<File | null>(null);
  const [preview, setPreview]               = useState<string | null>(null);
  const [contextFile, setContextFile]       = useState<File | null>(null);
  const [contextPreview, setContextPreview] = useState<string | null>(null);
  const [dragging, setDragging]             = useState(false);
  const inputRef   = useRef<HTMLInputElement>(null);
  const contextRef = useRef<HTMLInputElement>(null);

  function handleFile(f: File) {
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  function handleContextFile(f: File) {
    setContextFile(f);
    setContextPreview(URL.createObjectURL(f));
  }

  function clearFile() {
    setFile(null);
    setPreview(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Drop zone */}
      <div
        onClick={() => !file && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault(); setDragging(false);
          const f = e.dataTransfer.files[0]; if (f) handleFile(f);
        }}
        style={{
          border: `2px dashed ${dragging ? "var(--indigo)" : "var(--border-default)"}`,
          borderRadius: "var(--r-xl)", padding: 28,
          textAlign: "center", cursor: file ? "default" : "pointer",
          background: dragging ? "var(--bg-hover)" : "var(--glass-bg)",
          backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)",
          transition: "all 0.2s ease",
          minHeight: 200, display: "flex", alignItems: "center", justifyContent: "center",
        }}
      >
        {preview ? (
          <div style={{ position: "relative", display: "inline-block" }}>
            <img src={preview} alt="meal" style={{ maxHeight: 200, borderRadius: "var(--r-md)" }} />
            <button
              onClick={(e) => { e.stopPropagation(); clearFile(); }}
              style={{
                position: "absolute", top: -8, right: -8,
                width: 24, height: 24, borderRadius: "50%",
                background: "var(--danger)", border: "none",
                color: "white", display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <X size={12} />
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <div style={{
              width: 56, height: 56, borderRadius: "var(--r-lg)",
              background: "var(--bg-hover)",
              display: "flex", alignItems: "center", justifyContent: "center",
              animation: "float 3s ease-in-out infinite",
            }}>
              <Camera size={26} color="var(--indigo)" />
            </div>
            <div>
              <p style={{ color: "var(--text-2)", fontWeight: 600, marginBottom: 4 }}>
                Drop a meal photo here
              </p>
              <p style={{ color: "var(--text-3)", fontSize: 13 }}>or click to browse</p>
            </div>
            <div style={{
              display: "flex", alignItems: "center", gap: 6, padding: "6px 14px",
              background: "var(--bg-hover)", borderRadius: "var(--r-full)",
            }}>
              <Upload size={12} color="var(--indigo)" />
              <span style={{ fontSize: 12, color: "var(--indigo)", fontWeight: 600 }}>
                JPG, PNG, WEBP up to 10 MB
              </span>
            </div>
          </div>
        )}
      </div>
      <input ref={inputRef} type="file" accept="image/*" style={{ display: "none" }}
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />

      {/* Optional nutrition label — shown only after a meal photo is selected */}
      {file && (
        <div>
          <p style={{ fontSize: 12, color: "var(--text-3)", marginBottom: 8, display: "flex", alignItems: "center", gap: 4 }}>
            <Tag size={11} /> Optional: add a nutrition label to improve accuracy
          </p>
          <div
            onClick={() => contextRef.current?.click()}
            style={{
              border: "1px dashed var(--border-default)", borderRadius: "var(--r-md)",
              padding: "10px 14px", display: "flex", alignItems: "center", gap: 10,
              cursor: "pointer", background: "var(--glass-bg)",
              backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)",
              transition: "all 0.2s ease",
            }}
          >
            {contextPreview ? (
              <>
                <img src={contextPreview} alt="label" style={{ height: 44, borderRadius: "var(--r-xs)" }} />
                <span style={{ fontSize: 12, color: "var(--success)", fontWeight: 500 }}>
                  Nutrition label added
                </span>
                <button
                  onClick={(e) => { e.stopPropagation(); setContextFile(null); setContextPreview(null); }}
                  style={{
                    marginLeft: "auto", background: "transparent", border: "none",
                    color: "var(--danger)", cursor: "pointer", display: "flex",
                  }}
                >
                  <X size={14} />
                </button>
              </>
            ) : (
              <span style={{ fontSize: 12, color: "var(--text-3)", display: "flex", alignItems: "center", gap: 6 }}>
                <Camera size={13} /> Add nutrition label or packaging photo
              </span>
            )}
          </div>
          <input ref={contextRef} type="file" accept="image/*" style={{ display: "none" }}
            onChange={(e) => { const f = e.target.files?.[0]; if (f) handleContextFile(f); }} />
        </div>
      )}

      {/* Log button — only after photo selected */}
      {file && (
        <button
          onClick={() => onSubmit(file, contextFile ?? undefined)}
          className="btn-glow"
          style={{
            padding: "14px", fontSize: 15, borderRadius: "var(--r-md)",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          }}
        >
          <Sparkles size={16} strokeWidth={2.5} />
          Log Meal
        </button>
      )}
    </div>
  );
}
