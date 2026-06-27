import { CheckCircle2, AlertCircle, X, Loader2 } from "lucide-react";
import { useMealQueue } from "../../store/mealQueueStore";

const MESSAGES = {
  parsing: "Analyzing meal…",
  saving:  "Saving to your log…",
  done:    "Meal logged!",
  error:   "Couldn't log this meal",
};

const COLORS = {
  parsing: "var(--accent)",
  saving:  "var(--accent)",
  done:    "var(--success)",
  error:   "var(--danger)",
};

export default function MealProcessingToast() {
  const { queue, dismiss } = useMealQueue();
  if (queue.length === 0) return null;

  return (
    <div style={{
      position: "fixed",
      bottom: "calc(var(--nav-height) + 12px)",
      left: "50%",
      transform: "translateX(-50%)",
      zIndex: 200,
      display: "flex",
      flexDirection: "column",
      gap: 8,
      width: "min(340px, calc(100vw - 40px))",
      pointerEvents: "none",
    }}>
      {queue.map((meal) => {
        const color = COLORS[meal.status];
        const settled = meal.status === "done" || meal.status === "error";
        return (
          <div
            key={meal.id}
            style={{
              background: "var(--bg-elevated)",
              borderRadius: "var(--r-lg)",
              padding: "12px 14px",
              display: "flex",
              alignItems: "center",
              gap: 10,
              boxShadow: "var(--shadow-lg)",
              animation: "fade-up 0.25s ease forwards",
              pointerEvents: "auto",
            }}
          >
            <div style={{ flexShrink: 0, color, display: "flex" }}>
              {!settled ? (
                <Loader2 size={17} style={{ animation: "spin 0.8s linear infinite" }} />
              ) : meal.status === "done" ? (
                <CheckCircle2 size={17} />
              ) : (
                <AlertCircle size={17} />
              )}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-1)", marginBottom: 1 }}>
                {MESSAGES[meal.status]}
              </p>
              <p style={{
                fontSize: 11, color: "var(--text-3)",
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              }}>
                {meal.label}
              </p>
            </div>

            {settled && (
              <button
                onClick={() => dismiss(meal.id)}
                aria-label="Dismiss"
                style={{
                  flexShrink: 0, width: 28, height: 28,
                  borderRadius: "var(--r-sm)", border: "none",
                  background: "var(--bg-hover)", cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: "var(--text-3)",
                }}
              >
                <X size={13} />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
