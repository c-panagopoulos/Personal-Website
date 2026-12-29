import { useEffect } from "react";
import { STORY_STOPS } from "./useStoryMotion.js";

const SETTLE_AFTER = 140; // ms without scrolling, before a story that stopped halfway goes on
const NEAR = 2; // px, because scroll positions are rounded

// Quick at the start, so the picture answers the finger at once, and soft at the end.
const ease = (t) => 1 - (1 - t) ** 2.4;
// Into the first project the end is shorter, because the card fills only when the page arrives.
const easeIn = (t) => 1 - (1 - t) ** 1.6;
const ALMOST = 0.15; // of the last step. From here on the card is in place, and the next swipe is for the page.

/**
 * On a touch screen one swipe plays the story up to its next scene, so it never stops halfway.
 * After the last scene, and with a mouse or a keyboard, the page scrolls as usual.
 */
export function useStorySwipe(ref) {
  useEffect(() => {
    const story = ref.current;
    const area = document.getElementById("main");
    let stops = [];
    let start = null; // where the finger went down, until the direction is known
    let ours = false; // this swipe moves the story and not the page
    let down = false;
    let touched = false;
    let goal = -1; // the stop that the story is on its way to
    let direction = 1;
    let lastY = window.scrollY;
    let frame = 0;
    let timer = 0;

    function measure() {
      const top = story.getBoundingClientRect().top + window.scrollY;
      const travel = story.offsetHeight - story.querySelector(".stage").offsetHeight;
      stops = STORY_STOPS.map((part) => Math.round(top + part * travel));
    }

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      goal = -1;
    }

    function play(index) {
      cancelAnimationFrame(frame);
      goal = index;
      const from = window.scrollY;
      const way = stops[index] - from;
      const soft = index === stops.length - 1 && way > 0 ? easeIn : ease;
      const time = Math.min(1300, 500 + Math.abs(way) * 0.8);
      let begin = 0;
      frame = requestAnimationFrame(function step(now) {
        begin ||= now;
        const t = Math.min(1, (now - begin) / time);
        window.scrollTo({ top: from + way * soft(t), behavior: "instant" });
        if (t < 1) frame = requestAnimationFrame(step);
        else stop();
      });
    }

    /** The next stop in this direction, or -1 when the page has to scroll by itself. */
    function nextStop(forward) {
      const y = window.scrollY;
      if (goal >= 0) {
        const next = goal + (forward ? 1 : -1);
        return Math.min(stops.length - 1, Math.max(0, next));
      }
      if (y > stops.at(-1) + NEAR) return -1;
      return forward ? stops.findIndex((at) => at > y + NEAR) : stops.findLastIndex((at) => at < y - NEAR);
    }

    function onStart(event) {
      clearTimeout(timer);
      down = touched = true;
      ours = false;
      start = event.touches.length === 1 ? event.touches[0] : null;
    }

    function onMove(event) {
      if (ours) {
        if (event.cancelable) event.preventDefault();
        return;
      }
      if (!start || !event.cancelable || event.touches.length > 1) return;
      const dy = start.clientY - event.touches[0].clientY;
      const dx = start.clientX - event.touches[0].clientX;
      if (!dy && !dx) return;
      start = null;
      if (Math.abs(dx) > Math.abs(dy)) return;
      measure();
      const last = stops.at(-1);
      if (dy > 0 && goal === stops.length - 1 && last - window.scrollY < (last - stops.at(-2)) * ALMOST) {
        stop();
        window.scrollTo({ top: last, behavior: "instant" });
        return;
      }
      const next = nextStop(dy > 0);
      if (next < 0) return;
      ours = true;
      event.preventDefault();
      if (next !== goal) play(next);
    }

    function onEnd(event) {
      down = event.touches.length > 0;
      if (!down) wait();
    }

    // A swipe that began below the story can end inside it.
    function wait() {
      clearTimeout(timer);
      if (!touched || down || frame) return;
      timer = setTimeout(() => {
        measure();
        const y = window.scrollY;
        if (y >= stops.at(-1) - NEAR || stops.some((at) => Math.abs(at - y) <= NEAR)) return;
        const next = nextStop(direction > 0);
        if (next >= 0) play(next);
      }, SETTLE_AFTER);
    }

    function onScroll() {
      const y = window.scrollY;
      if (y !== lastY) direction = Math.sign(y - lastY);
      lastY = y;
      wait();
    }

    const other = () => {
      touched = false;
      clearTimeout(timer);
      stop();
    };
    // A link has its own way to go.
    const onClick = (event) => event.target.closest("a") && stop();

    area.addEventListener("touchstart", onStart, { passive: true });
    area.addEventListener("touchmove", onMove, { passive: false });
    area.addEventListener("touchend", onEnd);
    area.addEventListener("touchcancel", onEnd);
    document.addEventListener("click", onClick, true);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", other, { passive: true });
    window.addEventListener("keydown", other);
    return () => {
      stop();
      clearTimeout(timer);
      area.removeEventListener("touchstart", onStart);
      area.removeEventListener("touchmove", onMove);
      area.removeEventListener("touchend", onEnd);
      area.removeEventListener("touchcancel", onEnd);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", other);
      window.removeEventListener("keydown", other);
    };
  }, [ref]);
}
