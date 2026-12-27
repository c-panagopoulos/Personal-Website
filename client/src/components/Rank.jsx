import { useEffect, useRef } from "react";
import { usePlay } from "../hooks/usePlay.js";

/** "Top 12%", counting down from 100 like a place that gets better. */
export default function Rank({ top }) {
  const [ref, play] = usePlay();
  const number = useRef(null);

  useEffect(() => {
    if (play !== "go") return;
    const start = performance.now();
    let frame = requestAnimationFrame(function count(now) {
      const t = Math.min(1, Math.max(0, (now - start) / 1400));
      number.current.textContent = Math.round(100 - (100 - top) * (1 - (1 - t) ** 4));
      if (t < 1) frame = requestAnimationFrame(count);
    });
    return () => cancelAnimationFrame(frame);
  }, [play, top]);

  return (
    <strong className="result" ref={ref}>
      <span className="sr-only">Top {top}%</span>
      <span aria-hidden="true">
        Top <span ref={number}>{play === "wait" ? 100 : top}</span>%
      </span>
    </strong>
  );
}
