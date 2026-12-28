import { useLayoutEffect } from "react";

const clamp = (value) => Math.min(1, Math.max(0, value));
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const mix = (a, b, t) => a + (b - a) * t;

/** The part of the scroll that belongs to the introduction. The story of the containers has the rest. */
const INTRO = 0.25;

/** Where each scene is complete and nothing moves, as parts of the whole scroll. A swipe stops only here. */
const storyAt = (p) => INTRO + (1 - INTRO) * p;
export const STORY_STOPS = [0, storyAt(0), storyAt(0.36), storyAt(0.74), 1];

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
 * From one size to another the way a camera moves: every step makes the picture bigger or smaller
 * by the same factor, and the place follows the size, so one point of the picture stays still.
 */
function zoom(a, b, t) {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const w = a.w * (b.w / a.w) ** t;
  return between(a, b, (w - a.w) / (b.w - a.w));
}

/**
 * Plays the story with the scroll position. The containers stand still in one grid and only the
 * camera moves. It goes into the full stop after my name, which is the first container. Then it
 * steps back, and the container turns out to be one of three and then one of many. At the end it goes
 * into the box of Glint, which becomes the first project card. In the numbers from 0 to 1 below,
 * `intro` is the way through the introduction and `p` the way through the story after it.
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
    const target = movers.findIndex((mover) => "open" in mover.dataset);
    let shapes;
    let frame = 0;

    const lits = movers.map((mover) => mover.querySelector(".mover__lit"));
    const labels = movers.map((mover) => mover.querySelector(".mover__label"));
    function measure() {
      const at = (el) => shapeOf(el, stage);
      const workTop = work.getBoundingClientRect().top;
      const bar = parseFloat(getComputedStyle(work).scrollMarginTop) || 0;
      const open = at(card);
      // Where the card will be on the screen when the story ends.
      open.y = card.getBoundingClientRect().top - workTop + bar;
      const grid = [...many.querySelectorAll(".box")].map(at);
      const trio = [...three.querySelectorAll(".box")].map(at);
      const box = grid[0];

      // So close that the first box covers the whole window.
      const left = stage.getBoundingClientRect().left;
      const [width, height] = [document.documentElement.clientWidth, stage.offsetHeight];
      const near = Math.max(width / box.w, height / box.h) * 1.25;
      const inside = {
        ...box,
        x: (width - box.w * near) / 2 - left,
        y: (height - box.h * near) / 2,
        w: box.w * near,
        h: box.h * near,
        radius: box.radius * near,
      };
      // So far that three boxes fill the place of the three.
      const gap = grid[1].x - box.x - box.w;
      const far = (trio[2].x + trio[2].w - trio[0].x) / (3 * box.w + 2 * gap);
      const close = { ...trio[0], w: box.w * far, h: box.h * far, radius: box.radius * far };

      const dot = { ...at(hero.querySelector(".hero__dot")), pad: 0, font: box.font };
      shapes = { dot, inside, close, grid, open };
    }

    /** Where the camera shows the first box. The place of every other box follows from it. */
    function firstBox(intro, p) {
      const { dot, inside, close, grid } = shapes;
      if (p <= 0) return zoom(dot, inside, during(intro, 0.03, 0.7));
      return zoom(zoom(inside, close, during(p, 0.04, 0.28)), grid[0], during(p, 0.45, 0.68));
    }

    function shapeAt(i, intro, p) {
      const { grid, open } = shapes;
      const dive = during(p, 0.79, 0.97);
      // The box that the camera follows, and where it is in the grid.
      const [seen, from] = dive ? [zoom(grid[target], open, dive), grid[target]] : [firstBox(intro, p), grid[0]];
      if (i === (dive ? target : 0)) return seen;
      const box = grid[i];
      const sx = seen.w / from.w;
      const sy = dive ? sx : seen.h / from.h;
      return {
        x: seen.x + (box.x - from.x) * sx,
        y: seen.y + (box.y - from.y) * sy,
        w: box.w * sx,
        h: box.h * sy,
        radius: box.radius * sx,
        pad: box.pad * sx,
        font: box.font * sx,
      };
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
      // The words grow around the full stop, until they are too close to read.
      const { dot } = shapes;
      const stop = firstBox(intro, 0);
      const size = stop.w / dot.w;
      show(hero, 1 - clamp((size - 2) / 5));
      hero.style.transformOrigin = `${dot.x + dot.w / 2}px ${dot.y + dot.h / 2}px`;
      hero.style.transform =
        size === 1 || size > 8
          ? ""
          : `translate(${stop.x + stop.w / 2 - dot.x - dot.w / 2}px, ${stop.y + stop.h / 2 - dot.y - dot.h / 2}px) scale(${size})`;
      show(first, during(intro, 0.54, 0.74) * (1 - during(p, 0.02, 0.09)));
      show(three, during(p, 0.2, 0.29) * (1 - during(p, 0.44, 0.51)));
      show(many, during(p, 0.52, 0.63) * (1 - during(p, 0.78, 0.86)));
      work.classList.toggle("is-waiting", !done);
      // The stage scrolls away behind the real card, which stays still for a moment.
      moving.style.visibility = done ? "hidden" : "";

      movers.forEach((mover, i) => {
        const { x, y, w, h, radius, pad, font } = shapeAt(i, intro, p);
        const opens = i === target;
        const light = lits[i] ? lightAt(i, p) : 0;
        // Only the first three show until the camera steps back again.
        const there = i === 0 ? 1 : i < 3 ? Number(p > 0.04) : during(p, 0.42, 0.52);
        mover.style.transform = `translate(${x}px, ${y}px)`;
        mover.style.width = `${w}px`;
        mover.style.height = `${h}px`;
        mover.style.borderRadius = `${radius}px`;
        mover.style.opacity = there * (opens ? 1 : 1 - during(p, 0.79, 0.88));
        // No dark edge may show around a box that is fully lit.
        mover.style.backgroundColor = light === 1 ? "transparent" : "";
        if (!lits[i]) return;
        lits[i].style.opacity = light;
        labels[i].style.padding = `${pad}px`;
        labels[i].style.fontSize = `${font}px`;
        if (i === 0) labels[i].style.opacity = during(p, 0.14, 0.26);
        if (opens) labels[i].style.opacity = 1 - during(p, 0.79, 0.84);
      });
      // Inside the container everything is light blue, also behind the line of sections.
      document.documentElement.classList.toggle("is-inside", intro > 0.5 && p < 0.12);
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
      document.documentElement.classList.remove("is-inside");
    };
  }, [ref]);
}
