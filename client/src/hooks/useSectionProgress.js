import { useEffect, useState } from "react";
import { chosenSection } from "../lib/scroll.js";

/**
 * Tells which section the visitor is reading. `onProgress(index, part)` runs on every
 * scroll frame, where `part` goes from 0 to 1 inside that section. Only the index is
 * React state, so scrolling does not re-render the navigation.
 */
export function useSectionProgress(ids, onProgress) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    let frame = 0;

    function measure() {
      frame = 0;
      const view = window.innerHeight;
      const end = document.documentElement.scrollHeight;
      const tops = ids.map((id) => document.getElementById(id).getBoundingClientRect().top + window.scrollY);

      // The reading line sits a third of the way down the screen. Just before the end of the page it
      // slides to the bottom, because a short last section never reaches the top.
      const left = Math.max(0, end - view - window.scrollY);
      const slide = Math.max(0, 1 - left / view) ** 12;
      const line = window.scrollY + view * (0.35 + 0.65 * slide);

      let index = 0;
      while (index < ids.length - 1 && line >= tops[index + 1]) index++;
      // Two short sections can share the end of the page. Then the one that was chosen counts.
      const target = ids.indexOf(chosenSection());
      const offset = tops[target] - window.scrollY; // NaN without a choice, so the test below fails
      if (offset > -3 && offset < view * 0.35) index = target;
      const from = index === 0 ? view * 0.35 : tops[index];
      const to = tops[index + 1] ?? end;
      const part = Math.min(1, Math.max(0, (line - from) / (to - from)));

      setCurrent(index);
      onProgress(index, part);
    }

    const request = () => {
      frame ||= requestAnimationFrame(measure);
    };

    measure();
    // Images and the assistant change the height of the page after the first render.
    const observer = new ResizeObserver(request);
    observer.observe(document.body);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, [ids, onProgress]);

  return current;
}
