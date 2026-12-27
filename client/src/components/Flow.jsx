import { useEffect, useRef, useState } from "react";
import { usePlay } from "../hooks/usePlay.js";

const STEPS = [
  { name: "Request", text: "A client’s budget" },
  { name: "Calculate", text: "Code does the numbers" },
  { name: "Judge", text: "The model picks what to fund", model: true },
  { name: "Verify", text: "Code checks every rule" },
  { name: "Plan", text: "Or no spend, if nothing is safe" },
];

// One request goes through the agent. Verify finds a broken rule and sends it back once.
const ROUTE = [0, 1, 2, 3, "back", 2, 3, 4];
const BACK = ROUTE.indexOf("back");
const MOVE = 380;
const STAY = 480;

export default function Flow() {
  const [ref, play] = usePlay();
  const token = useRef(null);
  const [active, setActive] = useState(null);

  useEffect(() => {
    if (play !== "go") return;
    const root = ref.current.getBoundingClientRect();
    const steps = [...ref.current.querySelectorAll("li")].map((el) => {
      const box = el.getBoundingClientRect();
      return [box.left - root.left + box.width / 2, box.top - root.top + box.height / 2];
    });
    const loop = ref.current.querySelector(".flow__loop").getBoundingClientRect().top - root.top + 25;

    // The token hides under a step while the step works, and shows on the arrows between them.
    const frames = [];
    const timers = [];
    let time = 0;
    const put = ([x, y]) => frames.push({ time, transform: `translate(${x}px, ${y}px)` });
    ROUTE.forEach((stop, i) => {
      if (stop === "back") {
        const [from, to] = [steps[ROUTE[i - 1]], steps[ROUTE[i + 1]]];
        timers.push(setTimeout(() => setActive("back"), time));
        time += MOVE / 2;
        put([from[0], loop]);
        time += MOVE * 1.5;
        put([to[0], loop]);
        return;
      }
      if (i > 0) time += i === BACK + 1 ? MOVE / 2 : MOVE;
      put(steps[stop]);
      timers.push(setTimeout(() => setActive(stop), Math.max(0, time - 90)));
      time += STAY;
      put(steps[stop]);
    });
    timers.push(setTimeout(() => setActive(null), time + 500));

    const animation = token.current.animate(
      frames.map(({ time: at, transform }) => ({ offset: at / time, transform, opacity: 1 })),
      { duration: time }
    );
    return () => {
      animation.cancel();
      timers.forEach(clearTimeout);
    };
  }, [play, ref]);

  return (
    <div className="flow wide" ref={ref}>
      <span className="flow__token" ref={token} aria-hidden="true" />
      <ol>
        {STEPS.map((step, i) => (
          <li
            key={step.name}
            className={`flow__step ${step.model ? "flow__step--model" : ""} ${active === i ? "is-active" : ""}`}
          >
            <strong>{step.name}</strong>
            {step.text}
          </li>
        ))}
      </ol>
      <p className={active === "back" ? "flow__loop is-active" : "flow__loop"}>
        <span className="sr-only">From Verify back to Judge: </span>Rule broken? Fix it.
      </p>
    </div>
  );
}
