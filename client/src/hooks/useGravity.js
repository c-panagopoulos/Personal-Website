import { useEffect, useState } from "react";

const CAN_PLAY = "(min-width: 900px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const STEP = 1000 / 60;
const LEAN = 0.38; // radians, about 22 degrees: more than that and the name on the box is hard to read
const UPRIGHT = 1.5e-5; // how strongly a box that leans turns back
const WALL = 400; // thick, so a fast box cannot jump through

/**
 * Gives the boxes of one room real weight. They fall in, and the mouse can pick them up and throw
 * them, but never out of the room. The idea comes from Gravity of fancycomponents.dev.
 * `onBlocked` runs when the mouse pulls the box with data-bad against a wall.
 */
function startRoom(Matter, room, onBlocked) {
  const { Engine, Bodies, Body, Composite, Constraint, Sleeping } = Matter;
  const items = [...room.children].map((el, i) => ({ el, i }));
  const engine = Engine.create({ enableSleeping: true });
  let size = 0;
  let closed = false; // the ceiling comes when every box is inside
  let held = null;
  let frame = 0;
  let last = 0;

  function wall(x, y, w, h) {
    return Bodies.rectangle(x, y, w, h, { isStatic: true, friction: 0.6 });
  }

  function build(first) {
    Composite.clear(engine.world, false);
    held = null;
    const [w, h] = [room.clientWidth, room.clientHeight];
    size = w;
    closed = !first;
    Composite.add(engine.world, [
      wall(w / 2, h + WALL / 2, w + 2 * WALL, WALL),
      wall(-WALL / 2, 0, WALL, 10 * WALL),
      wall(w + WALL / 2, 0, WALL, 10 * WALL),
    ]);
    if (closed) Composite.add(engine.world, wall(w / 2, -WALL / 2, w + 2 * WALL, WALL));
    for (const item of items) {
      item.w = item.el.offsetWidth;
      item.h = item.el.offsetHeight;
      item.homeX = item.el.offsetLeft + item.w / 2;
      item.homeY = item.el.offsetTop + item.h / 2;
      const drop = first ? h + 60 + item.i * 34 : 0;
      item.body = Bodies.rectangle(item.homeX, item.homeY - drop, item.w, item.h, {
        chamfer: { radius: 6 },
        restitution: 0.3,
        friction: 0.4,
        frictionAir: 0.012,
        angle: first ? (((item.i * 53) % 40) - 20) / 60 : 0, // the same on every visit
      });
    }
    Composite.add(engine.world, items.map((item) => item.body));
  }

  function draw() {
    for (const { el, body, homeX, homeY } of items) {
      el.style.transform = `translate(${body.position.x - homeX}px, ${body.position.y - homeY}px) rotate(${body.angle}rad)`;
    }
  }

  /** One step of the physics. A box with a name can lean, but never turns over, so it can always be read. */
  function step() {
    const named = items.filter(({ el, body }) => el.textContent && !body.isSleeping);
    for (const { body } of named) if (Math.abs(body.angle) > 0.05) body.torque -= body.angle * body.inertia * UPRIGHT;
    Engine.update(engine, STEP);
    for (const { body } of named) {
      if (Math.abs(body.angle) <= LEAN) continue;
      Body.setAngle(body, Math.sign(body.angle) * LEAN);
      Body.setAngularVelocity(body, 0);
    }
  }

  function tick(now) {
    const steps = Math.min(3, Math.max(1, Math.round((now - last) / STEP)));
    last = now;
    for (let i = 0; i < steps; i++) step();
    if (!closed && items.every(({ body }) => body.bounds.min.y > 0)) {
      closed = true;
      Composite.add(engine.world, wall(size / 2, -WALL / 2, size + 2 * WALL, WALL));
    }
    draw();
    // Nothing runs while every box lies still.
    frame = held || items.some(({ body }) => !body.isSleeping) ? requestAnimationFrame(tick) : 0;
  }

  function run() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  /** Where the mouse is in the room, and never outside it. */
  function pointIn(event) {
    const box = room.getBoundingClientRect();
    return {
      x: Math.min(box.width, Math.max(0, event.clientX - box.left)),
      y: Math.min(box.height, Math.max(0, event.clientY - box.top)),
    };
  }

  function onDown(event) {
    const item = items.find(({ el }) => el === event.target);
    if (!item || !closed || event.button !== 0) return;
    event.preventDefault();
    room.setPointerCapture(event.pointerId);
    const point = pointIn(event);
    items.forEach(({ body }) => Sleeping.set(body, false));
    held = Constraint.create({
      pointA: point,
      bodyB: item.body,
      pointB: { x: point.x - item.body.position.x, y: point.y - item.body.position.y },
      length: 0,
      stiffness: 0.12,
      damping: 0.1,
    });
    Composite.add(engine.world, held);
    room.dataset.held = "";
    run();
  }
  function onMove(event) {
    if (!held) return;
    held.pointA = pointIn(event);
    const { left, right, top, bottom } = room.parentElement.getBoundingClientRect();
    const outside = event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom;
    const bad = items.some(({ el, body }) => body === held.bodyB && "bad" in el.dataset);
    if (!bad || outside === "blocked" in room.parentElement.dataset) return;
    if (outside) {
      room.parentElement.dataset.blocked = "";
      onBlocked();
    } else delete room.parentElement.dataset.blocked;
  }
  function onUp() {
    if (!held) return;
    const { bodyB } = held;
    Composite.remove(engine.world, held);
    held = null;
    delete room.dataset.held;
    delete room.parentElement.dataset.blocked;
    const speed = Math.hypot(bodyB.velocity.x, bodyB.velocity.y);
    if (speed > 22) Body.setVelocity(bodyB, { x: (bodyB.velocity.x / speed) * 22, y: (bodyB.velocity.y / speed) * 22 });
  }

  const observer = new ResizeObserver(() => {
    if (room.clientWidth === size) return;
    build(false);
    draw();
    run();
  });

  build(true);
  draw();
  run();
  observer.observe(room);
  room.addEventListener("pointerdown", onDown);
  room.addEventListener("pointermove", onMove);
  room.addEventListener("pointerup", onUp);
  room.addEventListener("pointercancel", onUp);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    room.removeEventListener("pointerdown", onDown);
    room.removeEventListener("pointermove", onMove);
    room.removeEventListener("pointerup", onUp);
    room.removeEventListener("pointercancel", onUp);
    items.forEach(({ el }) => (el.style.transform = ""));
    Engine.clear(engine);
  };
}

/**
 * Real gravity for every ".room__boxes" inside `ref`, once `play` says "go". Returns "wait", "on", or
 * undefined where the boxes fall with plain CSS: on touch, where a drag has to scroll the page.
 * `onBlocked` must stay the same function.
 */
export function useGravity(ref, play, onBlocked) {
  const [state, setState] = useState(() => (window.matchMedia(CAN_PLAY).matches ? "wait" : undefined));

  useEffect(() => {
    if (state === undefined || play !== "go") return;
    let stops = [];
    let gone = false;
    // The physics engine is only for visitors who get this far.
    import("matter-js")
      .then(({ default: Matter }) => {
        if (gone) return;
        stops = [...ref.current.querySelectorAll(".room__boxes")].map((room) => startRoom(Matter, room, onBlocked));
        setState("on");
      })
      .catch(() => !gone && setState(undefined));
    return () => {
      gone = true;
      stops.forEach((stop) => stop());
    };
    // "on" is only for the styles, and must not start the rooms again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, play, onBlocked, state === undefined]);

  return state;
}
