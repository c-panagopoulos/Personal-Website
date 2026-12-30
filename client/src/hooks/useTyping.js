import { useEffect, useRef, useState } from "react";

const PACE = 80; // letters per second
const HURRY = 0.35; // and this part of what is left, so a long answer does not take long

/**
 * How many letters of `text` to show. The model often sends a whole answer in a tenth of a second,
 * so without this it appears all at once. Shows everything when `active` is false or with reduced motion.
 */
export function useTyping(text, active) {
  const [shown, setShown] = useState(0);
  const position = useRef(0);
  const [calm] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const typing = active && !calm && shown < text.length;

  useEffect(() => {
    if (!typing) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const left = text.length - position.current;
      position.current += (Math.max(0, now - last) / 1000) * (PACE + left * HURRY);
      last = now;
      setShown(Math.min(text.length, Math.floor(position.current)));
      if (position.current < text.length) frame = requestAnimationFrame(step);
      else position.current = text.length;
    });
    return () => cancelAnimationFrame(frame);
  }, [text, typing]);

  return typing ? shown : text.length;
}
