interface Props {
  size?: number;
  color?: string;
  className?: string;
  style?: React.CSSProperties;
}

/** The NutriFlow water-drop logomark — a single clean SVG, works as 2D logo and 3D source. */
export function NutriFlowMark({ size = 40, color = "var(--accent)", className, style }: Props) {
  return (
    <svg
      width={size}
      height={Math.round(size * 1.3)}
      viewBox="0 0 60 78"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      className={className}
      style={style}
      aria-label="Nutri Flow logo"
    >
      <path
        d="M30,3 C30,3 4,37 4,53 C4,68 15.5,75 30,75 C44.5,75 56,68 56,53 C56,37 30,3 30,3 Z"
        fill={color}
      />
      <path
        d="M17,55 Q23.5,47 30,52.5 Q36.5,58 43,50"
        fill="none"
        stroke="white"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.65"
      />
    </svg>
  );
}

/** Horizontal lockup: mark + wordmark */
export function NutriFlowLockup({ size = 32 }: { size?: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.35 }}>
      <NutriFlowMark size={size} />
      <span style={{
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
        fontWeight: 700,
        fontSize: size * 0.65,
        letterSpacing: "-0.025em",
        color: "var(--text-1)",
        lineHeight: 1,
      }}>
        Nutri <span style={{ color: "var(--accent)" }}>Flow</span>
      </span>
    </div>
  );
}

export default NutriFlowMark;
