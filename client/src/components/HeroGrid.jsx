import { useEffect, useRef } from "react";

const CELL = 64;
const STEP = CELL + 8;
const REACH = 190; // how far from the mouse a box still lights up
const BRIGHTEST = 0.34; // the text above has to stay easy to read
const RISE = 70; // ms, how fast a box lights up
const FADE = 650; // ms, how slowly it goes dark again
const STILL = 90; // ms without a move, after which the mouse counts as still

/** Empty containers behind the first screen. They light up where the mouse moves, and go dark behind it. */
export default function HeroGrid() {
  const ref = useRef(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const canvas = ref.current;
    const pen = canvas.getContext("2d");
    const color = getComputedStyle(canvas).color;
    const mouse = { x: 0, y: 0, at: -Infinity };
    let columns, left, top, levels;
    let frame = 0;
    let last = 0;

    function resize() {
      const { clientWidth: width, clientHeight: height } = canvas;
      const sharp = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * sharp;
      canvas.height = height * sharp;
      pen.scale(sharp, sharp);
      pen.fillStyle = color;
      columns = Math.ceil(width / STEP) + 1;
      const rows = Math.ceil(height / STEP) + 1;
      // The same part of a box is cut off on opposite sides.
      left = (width - columns * STEP + STEP - CELL) / 2;
      top = (height - rows * STEP + STEP - CELL) / 2;
      levels = new Float32Array(columns * rows);
    }

    function draw(now) {
      const time = Math.min(now - last, 50);
      last = now;
      const moving = now - mouse.at < STILL;
      const rise = 1 - Math.exp(-time / RISE);
      const fade = Math.exp(-time / FADE);
      let lit = moving;
      pen.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      levels.forEach((level, i) => {
        const x = left + (i % columns) * STEP;
        const y = top + Math.floor(i / columns) * STEP;
        const near = moving ? Math.max(0, 1 - Math.hypot(x + CELL / 2 - mouse.x, y + CELL / 2 - mouse.y) / REACH) : 0;
        const goal = near * near;
        level = goal > level ? level + (goal - level) * rise : Math.max(goal, level * fade);
        if (level < 0.01 && !goal) level = 0;
        levels[i] = level;
        if (!level) return;
        lit = true;
        pen.globalAlpha = level * BRIGHTEST;
        pen.beginPath();
        pen.roundRect(x, y, CELL, CELL, 8);
        pen.fill();
      });
      frame = lit ? requestAnimationFrame(draw) : 0;
    }

    function onMove(event) {
      // Only on the first screen. After that the camera goes into the first container.
      if (event.pointerType !== "mouse" || window.scrollY > 40) return;
      const box = canvas.getBoundingClientRect();
      mouse.x = event.clientX - box.left;
      mouse.y = event.clientY - box.top;
      mouse.at = performance.now();
      if (frame) return;
      last = mouse.at;
      frame = requestAnimationFrame(draw);
    }

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas className="hero-grid" ref={ref} aria-hidden="true" />;
}
