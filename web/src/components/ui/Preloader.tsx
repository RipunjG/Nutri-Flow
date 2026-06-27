import { useEffect, useRef, useState } from "react";
import { gsap } from "../../lib/gsap";

const LETTERS_NUTRI = ["N", "U", "T", "R", "I"];
const LETTERS_FLOW  = ["F", "L", "O", "W"];

function useScoreCount(target: number, delay: number, duration = 800) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    const timer = setTimeout(() => {
      const start = performance.now();
      let raf: number;
      const step = (now: number) => {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        setVal(Math.round(eased * target));
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
      return () => cancelAnimationFrame(raf);
    }, delay);
    return () => clearTimeout(timer);
  }, [target, delay, duration]);
  return val;
}

interface Props {
  onDone: () => void;
}

export default function Preloader({ onDone }: Props) {
  const rootRef   = useRef<HTMLDivElement>(null);
  const scoreCount = useScoreCount(100, 1500, 700);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (rootRef.current) {
        rootRef.current.classList.add("exiting");
        setTimeout(onDone, 480);
      }
    }, 2600);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div ref={rootRef} className="preloader" role="status" aria-label="Loading Nutri Flow">

      {/* Animated drop logo */}
      <svg
        className="preloader__logo"
        width="56" height="74"
        viewBox="0 0 60 78"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
      >
        {/* Outer drop — draws in */}
        <path
          className="drop-outline"
          d="M30,3 C30,3 4,37 4,53 C4,68 15.5,75 30,75 C44.5,75 56,68 56,53 C56,37 30,3 30,3 Z"
          fill="none"
          stroke="#0ABF8A"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Wave inside — draws in after drop */}
        <path
          className="drop-wave"
          d="M17,55 Q23.5,47 30,52.5 Q36.5,58 43,50"
          fill="none"
          stroke="#0ABF8A"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>

      {/* Wordmark */}
      <div className="preloader__wordmark" aria-hidden>
        <span style={{ color: "var(--accent)" }}>
          {LETTERS_NUTRI.map((l, i) => (
            <span key={l} style={{ animationDelay: `${0.7 + i * 0.06}s` }}>{l}</span>
          ))}
        </span>
        <span>&nbsp;</span>
        <span>
          {LETTERS_FLOW.map((l, i) => (
            <span key={l} style={{ animationDelay: `${1.05 + i * 0.06}s` }}>{l}</span>
          ))}
        </span>
      </div>

      {/* Score count */}
      <div className="preloader__score" aria-hidden>
        {scoreCount}
      </div>

      <div className="preloader__tag" aria-hidden>
        Daily Nutrition Score
      </div>
    </div>
  );
}
