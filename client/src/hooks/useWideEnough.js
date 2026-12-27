import { useEffect, useState } from "react";

const read = () => ({
  wide: window.matchMedia("(min-width: 900px)").matches,
  canMove: window.innerHeight >= 600 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
});

/**
 * Says which story fits the window. It looks again only when the width or the motion setting
 * changes. On some phones the keyboard changes the height, and the page must not jump then.
 */
export function useWideEnough() {
  const [state, setState] = useState(read);

  useEffect(() => {
    let width = window.innerWidth;
    const update = () =>
      setState((old) => {
        const next = read();
        return next.wide === old.wide && next.canMove === old.canMove ? old : next;
      });
    const onResize = () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      update();
    };
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    window.addEventListener("resize", onResize);
    motion.addEventListener("change", update);
    return () => {
      window.removeEventListener("resize", onResize);
      motion.removeEventListener("change", update);
    };
  }, []);

  return state;
}
