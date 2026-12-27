import { useCallback, useEffect, useRef } from "react";
import { useSectionProgress } from "../hooks/useSectionProgress.js";
import { handleAnchorClick } from "../lib/scroll.js";
import { SECTIONS, SECTION_IDS } from "../lib/sections.js";

const STEP = 50; // from one section to the next
const PIECE = 40; // the drawn part of a step
const HEIGHT = STEP * SECTIONS.length - 6;
const LINE_X = 36;
const REACH = 150; // how near the mouse must be, in pixels
const BEND = 14; // more than this pushes the names over the cards
const POINTS = 12; // per piece

/** How far the line moves to the left at `y`, when it is pulled towards `mouseY`. */
function bendAt(y, pull, mouseY) {
  const ends = Math.sin(Math.min(1, Math.max(0, y / HEIGHT)) * Math.PI) ** 0.5;
  return BEND * pull * ends * Math.exp(-(((y - mouseY) / 60) ** 2));
}

function piecePath(index, pull, mouseY) {
  const from = index * STEP + 2;
  const points = Array.from({ length: POINTS + 1 }, (_, i) => {
    const y = from + (PIECE * i) / POINTS;
    return `${(LINE_X - bendAt(y, pull, mouseY)).toFixed(2)} ${y.toFixed(2)}`;
  });
  return `M${points.join("L")}`;
}

/** Moves a spring forward by `dt` seconds. */
function spring(state, target, stiffness, damping, dt) {
  state.speed += (stiffness * (target - state.value) - damping * state.speed) * dt;
  state.value += state.speed * dt;
}

/**
 * The sections of the page on one line that fills as you scroll. It bends towards the mouse
 * like a string, and the names move with it. The idea comes from Glint, where it only showed progress.
 */
export default function Rail() {
  const ref = useRef(null);
  const tracks = useRef([]);
  const fills = useRef([]);
  const names = useRef([]);

  const fill = useCallback((index, part) => {
    fills.current.forEach((path, i) => {
      const done = i < index ? 1 : i === index ? part : 0;
      path.style.strokeDasharray = `${done} 2`;
      path.style.opacity = done > 0 ? 1 : 0; // a round line cap shows even at length 0
    });
  }, []);
  const current = useSectionProgress(SECTION_IDS, fill);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;

    const pull = { value: 0, speed: 0 };
    const top = { value: HEIGHT / 2, speed: 0 };
    let near = 0;
    let mouseY = HEIGHT / 2;
    let frame = 0;
    let last = 0;

    function draw() {
      SECTIONS.forEach((_, i) => {
        const path = piecePath(i, pull.value, top.value);
        tracks.current[i].setAttribute("d", path);
        fills.current[i].setAttribute("d", path);
        names.current[i].style.transform = `translateX(${-bendAt(i * STEP + 22, pull.value, top.value).toFixed(2)}px)`;
      });
    }

    function tick(now) {
      // Small fixed steps keep the spring stable when a frame is late.
      const steps = Math.min(8, Math.max(1, Math.round((now - last) / 4)));
      last = now;
      for (let i = 0; i < steps; i++) {
        spring(pull, near, 320, 14, 0.004);
        spring(top, mouseY, 500, 40, 0.004);
      }
      const still = near === 0 && Math.abs(pull.value) < 0.002 && Math.abs(pull.speed) < 0.02;
      if (still) pull.value = pull.speed = 0;
      draw();
      frame = still ? 0 : requestAnimationFrame(tick);
    }

    function start() {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }

    function onMove(event) {
      const box = ref.current?.getBoundingClientRect();
      if (!box?.height || event.pointerType !== "mouse") return;
      const y = event.clientY - box.top;
      const outside = Math.max(0, -y, y - HEIGHT);
      const distance = Math.hypot(event.clientX - (box.right - 4), outside);
      near = Math.max(0, 1 - distance / REACH);
      mouseY = Math.min(HEIGHT, Math.max(0, y));
      if (near || pull.value) start();
    }
    function onLeave() {
      near = 0;
    }

    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <nav className="rail" aria-label="Sections">
      <div className="rail__inner" ref={ref} style={{ height: HEIGHT }}>
        <svg className="rail__line" width="40" height={HEIGHT} viewBox={`0 0 40 ${HEIGHT}`} aria-hidden="true">
          {SECTIONS.map((section, i) => (
            <g key={section.id}>
              <path ref={(el) => (tracks.current[i] = el)} className="rail__track" d={piecePath(i, 0, 0)} />
              <path ref={(el) => (fills.current[i] = el)} className="rail__fill" d={piecePath(i, 0, 0)} pathLength="1" />
            </g>
          ))}
        </svg>
        {SECTIONS.map((section, i) => (
          <a
            key={section.id}
            className="rail__link"
            href={`#${section.id}`}
            onClick={handleAnchorClick}
            aria-current={i === current ? "true" : undefined}
          >
            <span ref={(el) => (names.current[i] = el)}>{section.name}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}
