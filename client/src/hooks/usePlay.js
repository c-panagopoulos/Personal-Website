import { useEffect, useRef, useState } from "react";

/**
 * Plays an animation once, the first time the element is well inside the screen.
 * Put `play` on the element as data-play: "wait" before, "go" after, and nothing with reduced motion.
 * `edge` is how much of the screen, from the bottom, does not count yet.
 */
export function usePlay(edge = "22%") {
  const ref = useRef(null);
  const [play, setPlay] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? undefined : "wait"
  );

  useEffect(() => {
    if (play !== "wait") return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setPlay("go"), {
      rootMargin: `0px 0px -${edge} 0px`,
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [play, edge]);

  return [ref, play];
}
