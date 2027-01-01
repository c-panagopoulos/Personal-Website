import { useEffect } from "react";

const SIZE = 14; // px, how large the box is while it is away
const BESIDE = 20; // px, how far from the tip of the mouse it stays, so it does not lie under the tip
const STILL = 1400; // ms without a move, after which it goes home
const PULL = 130; // how strongly it is pulled to where it has to be
const DRAG = 17; // how fast it comes to rest
const TILT = 0.022; // degrees for each px per second

const clamp = (value, limit) => Math.min(limit, Math.max(-limit, value));

/**
 * The full stop after my name is a container, and containers can move. On the first screen it leaves
 * its place and comes along with the mouse, and goes home when the mouse is still, is on a link or
 * when the page scrolls, because the story starts inside it. The normal cursor stays as it is.
 */
export function useFullStop(storyRef, on) {
  useEffect(() => {
    if (!on || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const box = storyRef.current.querySelector(".mover");
    const home = storyRef.current.querySelector(".hero__dot");
    const mouse = { x: 0, y: 0, at: -Infinity, free: false };
    const at = { x: 0, y: 0, size: 1 }; // how far from home, and how large
    const speed = { x: 0, y: 0, size: 0 };
    let frame = 0;
    let last = 0;

    function rest() {
      frame = 0;
      for (const key of ["translate", "rotate", "scale", "transformOrigin"]) box.style[key] = "";
    }

    function draw(now) {
      const time = Math.min(now - last, 32) / 1000;
      last = now;
      const scrolled = window.scrollY > 4;
      const away = mouse.free && !scrolled && now - mouse.at < STILL;
      const place = home.getBoundingClientRect();
      const goal = { x: 0, y: 0, size: 1 };
      if (away) {
        goal.x = mouse.x + BESIDE - place.left - place.width / 2;
        goal.y = mouse.y + BESIDE - place.top - place.height / 2;
        goal.size = SIZE / place.width;
      }
      for (const key of ["x", "y", "size"]) {
        // On a scroll it has to be home before the camera gets there.
        const pull = PULL * (scrolled ? 5 : 1);
        speed[key] += ((goal[key] - at[key]) * pull - speed[key] * DRAG * (scrolled ? 2.4 : 1)) * time;
        at[key] += speed[key] * time;
      }
      if (!away && Math.hypot(at.x, at.y, speed.x, speed.y) < 0.5 && Math.abs(at.size - 1) < 0.01) return rest();
      if (!scrolled) {
        const stage = box.offsetParent.getBoundingClientRect();
        box.style.transformOrigin = `${place.left - stage.left + place.width / 2}px ${place.top - stage.top + place.height / 2}px`;
      }
      box.style.translate = `${at.x}px ${at.y}px`;
      box.style.rotate = `${clamp(speed.x * TILT, 24)}deg`;
      box.style.scale = at.size;
      frame = requestAnimationFrame(draw);
    }

    function onMove(event) {
      if (event.pointerType !== "mouse" || window.scrollY > 4) return;
      Object.assign(mouse, { x: event.clientX, y: event.clientY, at: performance.now() });
      mouse.free = !event.target.closest?.("a, button");
      if (frame || !mouse.free) return;
      last = mouse.at;
      frame = requestAnimationFrame(draw);
    }
    const onLeave = () => {
      mouse.free = false;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      rest();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [storyRef, on]);
}
