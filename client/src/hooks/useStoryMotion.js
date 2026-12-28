import { useLayoutEffect } from "react";

const clamp = (value) => Math.min(1, Math.max(0, value));
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const mix = (a, b, t) => a + (b - a) * t;

/** The part of the scroll that belongs to the introduction. The story of the containers has the rest. */
const INTRO = 0.25;

/** 0 before `from`, 1 after `to`, and a soft start and end in between. */
const during = (p, from, to) => ease(clamp((p - from) / (to - from)));

/** Position and look of a box, seen from the top left corner of the stage. */
function shapeOf(el, stage) {
  const box = el.getBoundingClientRect();
  const base = stage.getBoundingClientRect();
  const style = getComputedStyle(el);
  const label = getComputedStyle(el.querySelector("strong") ?? el);
  return {
    x: box.left - base.left,
    y: box.top - base.top,
    w: box.width,
    h: box.height,
    radius: parseFloat(style.borderTopLeftRadius),
    pad: parseFloat(style.paddingLeft),
    font: parseFloat(label.fontSize),
  };
}

function between(a, b, t) {
  if (t <= 0) return a;
  if (t >= 1) return b;
  return Object.fromEntries(Object.keys(a).map((key) => [key, mix(a[key], b[key], t)]));
}

/**
 * Plays the story with the scroll position. The full stop after my name grows and becomes the
 * first container. It shrinks and becomes three, the three become many, and the
 * box of Glint opens into the first project card. In the numbers from 0 to 1 below, `intro` is the
 * way through the introduction and `p` the way through the story after it.
 */
export function useStoryMotion(ref) {
  // Before the first paint, so the scenes never show on top of each other.
  useLayoutEffect(() => {
    const story = ref.current;
    const stage = story.querySelector(".stage");
    const [hero, first, three, many] = story.querySelectorAll(".scene");
    const moving = story.querySelector(".movers");
    const movers = [...story.querySelectorAll(".mover")];
    const work = document.getElementById("work");
    const card = work.querySelector(".project--glint");
    const last = movers.length - 1;
    let shapes;
    let frame = 0;

    const lits = movers.map((mover) => mover.querySelector(".mover__lit"));
    const labels = movers.map((mover) => mover.querySelector(".mover__label"));
    const note = labels[0].querySelector("span");

    function measure() {
      const at = (el) => shapeOf(el, stage);
      const workTop = work.getBoundingClientRect().top;
      const bar = parseFloat(getComputedStyle(work).scrollMarginTop) || 0;
      const open = at(card);
      // Where the card will be on the screen when the story ends.
      open.y = card.getBoundingClientRect().top - workTop + bar;
      const one = at(first.querySelector(".one__box"));
      const dot = at(hero.querySelector(".hero__dot"));
      shapes = {
        dot: { ...dot, pad: one.pad, font: one.font },
        one,
        three: [...three.querySelectorAll(".box")].map(at),
        many: [...many.querySelectorAll(".box")].map(at),
        open,
      };
    }

    function shapeAt(i, intro, p) {
      const { dot, one, three: trio, many: grid, open } = shapes;
      // Every later box starts under one of the three, so the three seem to split.
      const parent = trio[i % 3];
      const wait = i < 3 ? 0 : 0.05 * (i / last);
      const split = during(p, 0.45 + wait, 0.62 + wait);
      if (split > 0 || i > 2) {
        const placed = between(parent, grid[i], split);
        return "open" in movers[i].dataset ? between(placed, open, during(p, 0.8, 0.97)) : placed;
      }
      const grown = between(dot, one, during(intro, 0.05, 0.65));
      const leader = between(grown, trio[0], during(p, 0.05, 0.25));
      return i === 0 ? leader : between(leader, trio[i], during(p, 0.21, 0.33));
    }

    /** How much of the light blue shows. The first box goes dark when the projects light up. */
    function lightAt(i, p) {
      return i === 0 ? 1 - during(p, 0.52, 0.62) : during(p, 0.64, 0.7);
    }

    function draw() {
      frame = 0;
      const travel = story.offsetHeight - stage.offsetHeight;
      const way = clamp(-story.getBoundingClientRect().top / travel);
      const intro = clamp(way / INTRO);
      const p = clamp((way - INTRO) / (1 - INTRO));
      const done = p > 0.9995;

      const show = (scene, amount) => {
        scene.style.opacity = amount;
        scene.style.pointerEvents = amount > 0.5 ? "" : "none";
      };
      show(hero, 1 - during(intro, 0.05, 0.32));
      show(first, during(intro, 0.36, 0.58) * (1 - during(p, 0.03, 0.13)));
      show(three, during(p, 0.16, 0.26) * (1 - during(p, 0.42, 0.5)));
      show(many, during(p, 0.5, 0.61) * (1 - during(p, 0.78, 0.86)));
      work.classList.toggle("is-waiting", !done);
      // The stage scrolls away behind the real card, which stays still for a moment.
      moving.style.visibility = done ? "hidden" : "";

      movers.forEach((mover, i) => {
        const { x, y, w, h, radius, pad, font } = shapeAt(i, intro, p);
        const opens = "open" in mover.dataset;
        const light = lits[i] ? lightAt(i, p) : 0;
        const born = i === 0 || p > (i < 3 ? 0.21 : 0.45);
        mover.style.transform = `translate(${x}px, ${y}px)`;
        mover.style.width = `${w}px`;
        mover.style.height = `${h}px`;
        mover.style.borderRadius = `${radius}px`;
        mover.style.opacity = !born ? 0 : opens ? 1 : 1 - during(p, 0.79, 0.88);
        // No dark edge may show around a box that is fully lit.
        mover.style.backgroundColor = light === 1 ? "transparent" : "";
        if (!lits[i]) return;
        lits[i].style.opacity = light;
        labels[i].style.padding = `${pad}px`;
        labels[i].style.fontSize = `${font}px`;
        if (i === 0) labels[i].style.opacity = during(intro, 0.42, 0.62); // the full stop has no room for it
        if (opens) labels[i].style.opacity = 1 - during(p, 0.79, 0.84);
      });
      note.style.opacity = 1 - during(p, 0.03, 0.1);
      note.style.display = p > 0.1 ? "none" : "";
    }

    const request = () => {
      frame ||= requestAnimationFrame(draw);
    };
    const refresh = () => {
      measure();
      request();
    };
    // Tab can reach a link of the first scene when that scene is no longer visible.
    const onFocus = () => {
      if (hero.style.opacity < 0.5) window.scrollTo(0, 0);
    };

    measure();
    draw();
    // Fonts and images change the sizes after the first render.
    const observer = new ResizeObserver(refresh);
    [stage, card, ...story.querySelectorAll(".hero h1, .one__text, .story__title, .boxes")].forEach((el) => observer.observe(el));
    document.fonts?.ready.then(refresh);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", refresh);
    hero.addEventListener("focusin", onFocus);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", refresh);
      hero.removeEventListener("focusin", onFocus);
      work.classList.remove("is-waiting");
    };
  }, [ref]);
}
