import { useEffect } from "react";

// Beside the mouse the box is small. On text it opens around the tip of the mouse, and the letters
// under it turn dark. px: how large it is, and how far from the tip its middle stays.
const FREE = { size: 14, beside: 20 };
const ON_TEXT = [
  [".hero h1", { size: 96, beside: 0 }],
  [".hero__who", { size: 46, beside: 0 }],
  [".hero__name", { size: 30, beside: 0 }],
  // The word between the buttons. The box stays on the word, so it does not lie over the buttons.
  [".hero__actions > span", { size: 46, beside: 0, stays: true }],
];
const STILL = 1400; // ms without a move, after which it goes home
const PULL = 130; // how strongly it is pulled to where it has to be
const DRAG = 17; // how fast it comes to rest
const TILT = 0.022; // degrees for each px per second

const clamp = (value, limit) => Math.min(limit, Math.max(-limit, value));

/**
 * The full stop after my name is a container, and containers can move. On the first screen it leaves
 * its place and comes along with the mouse, and goes home when the mouse is still, is on a link or
 * when the page scrolls, because the story starts inside it. The normal cursor stays as it is.
 * A box of the story cannot mix with the text under it, so while it is away the layers of
 * .full-stop take its place.
 */
export function useFullStop(storyRef, on) {
  useEffect(() => {
    if (!on || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const box = storyRef.current.querySelector(".mover");
    const layers = storyRef.current.querySelectorAll(".full-stop");
    const home = storyRef.current.querySelector(".hero__dot");
    const texts = ON_TEXT.map(([selector, mode]) => ({ element: storyRef.current.querySelector(selector), mode }));
    const mouse = { x: 0, y: 0, at: -Infinity, free: false, mode: FREE };
    const at = { x: 0, y: 0, size: 1 }; // how far from home, and how large
    const speed = { x: 0, y: 0, size: 0 };
    let frame = 0;
    let last = 0;

    function rest() {
      frame = 0;
      box.style.visibility = "";
      for (const layer of layers) layer.style.display = "";
    }

    function draw(now) {
      const time = Math.min(now - last, 32) / 1000;
      last = now;
      const scrolled = window.scrollY > 4;
      const away = mouse.free && !scrolled && now - mouse.at < STILL;
      const place = home.getBoundingClientRect();
      const goal = { x: 0, y: 0, size: 1 };
      if (away) {
        goal.x = mouse.x + mouse.mode.beside - place.left - place.width / 2;
        goal.y = mouse.y + mouse.mode.beside - place.top - place.height / 2;
        goal.size = mouse.mode.size / place.width;
      }
      for (const key of ["x", "y", "size"]) {
        // On a scroll it has to be home before the camera gets there.
        const pull = PULL * (scrolled ? 5 : 1);
        speed[key] += ((goal[key] - at[key]) * pull - speed[key] * DRAG * (scrolled ? 2.4 : 1)) * time;
        at[key] += speed[key] * time;
      }
      if (!away && Math.hypot(at.x, at.y, speed.x, speed.y) < 0.5 && Math.abs(at.size - 1) < 0.01) return rest();
      const stage = box.offsetParent.getBoundingClientRect();
      box.style.visibility = "hidden";
      for (const { style } of layers) {
        style.display = "block";
        style.left = `${place.left - stage.left}px`;
        style.top = `${place.top - stage.top}px`;
        style.width = `${place.width}px`;
        style.height = `${place.height}px`;
        style.borderRadius = box.style.borderRadius;
        style.transform = `translate(${at.x}px, ${at.y}px) rotate(${clamp(speed.x * TILT, 24)}deg) scale(${at.size})`;
      }
      frame = requestAnimationFrame(draw);
    }

    /**
     * The blocks of text are as wide as the column, so only the lines themselves count. The font
     * makes the lines of the title taller than its block, up to my full name, so they end with the block.
     */
    function findText({ clientX: x, clientY: y }) {
      return texts.find(({ element }) => {
        const block = element.getBoundingClientRect();
        if (y < block.top || y > block.bottom) return false;
        const range = document.createRange();
        range.selectNodeContents(element);
        return [...range.getClientRects()].some((r) => x > r.left && x < r.right && y > r.top && y < r.bottom);
      });
    }

    function onMove(event) {
      if (event.pointerType !== "mouse" || window.scrollY > 4) return;
      Object.assign(mouse, { x: event.clientX, y: event.clientY, at: performance.now() });
      mouse.free = !event.target.closest?.("a, button");
      const text = findText(event);
      mouse.mode = text?.mode ?? FREE;
      if (mouse.mode.stays) {
        const word = text.element.getBoundingClientRect();
        mouse.x = word.left + word.width / 2;
        mouse.y = word.top + word.height / 2;
      }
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
