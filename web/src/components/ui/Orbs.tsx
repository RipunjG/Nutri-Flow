/** Very subtle ambient background orbs — dark mode only, opacity 2–3%. */
export default function Orbs() {
  return (
    <div style={{
      position: "fixed", inset: 0, overflow: "hidden",
      zIndex: 0, pointerEvents: "none",
    }}>
      {/* Emerald — top-left */}
      <div style={{
        position: "absolute",
        width: 900, height: 900, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(10,191,138,0.035) 0%, transparent 68%)",
        top: -250, left: -200,
        filter: "blur(80px)",
        animation: "orb-drift-1 48s ease-in-out infinite",
        willChange: "transform",
      }} />
      {/* Amber — bottom-right */}
      <div style={{
        position: "absolute",
        width: 700, height: 700, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(232,148,58,0.025) 0%, transparent 68%)",
        bottom: -150, right: -150,
        filter: "blur(80px)",
        animation: "orb-drift-2 52s ease-in-out infinite",
        willChange: "transform",
      }} />
    </div>
  );
}
