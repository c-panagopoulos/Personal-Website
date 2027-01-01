import { useRef } from "react";
import { PillLink } from "./Actions.jsx";
import { useFullStop } from "../hooks/useFullStop.js";
import Title from "./Title.jsx";
import { useStoryMotion } from "../hooks/useStoryMotion.js";
import { useStorySwipe } from "../hooks/useStorySwipe.js";
import { useWideEnough } from "../hooks/useWideEnough.js";

// The first three boxes are the ones of "one became two, two became three", so they stay unlit.
const WIDE = { count: 32, lit: { 10: "Glint", 13: "Hermes", 19: "TapStudy", 22: "This site" } };
const NARROW = { count: 20, lit: { 5: "Glint", 8: "TapStudy", 11: "Hermes", 14: "This site" } };

function Boxes({ count, lit }) {
  return (
    <div className="boxes" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={lit[i] ? "box box--lit" : "box"}>
          {lit[i]}
        </div>
      ))}
    </div>
  );
}

/** The boxes that move. They take their places from the boxes of the scenes, which are invisible then. */
function Movers({ count, lit }) {
  return (
    <div className="movers" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="mover" data-open={lit[i] === "Glint" ? "" : undefined}>
          {(i === 0 || lit[i]) && (
            <div className="mover__lit">
              <div className="mover__label">
                <strong>{i === 0 ? "Nextcloud" : lit[i]}</strong>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/** Who I am comes first. The full stop after my name is the first container of the story. */
function Hero() {
  return (
    <div className="scene hero">
      <p className="hero__name">
        Charalampos (Haris) <span>Panagopoulos</span>
      </p>
      <Title as="h1" end={<span className="hero__dot" aria-hidden="true" />}>
        Hi, I’m Haris
      </Title>
      <p className="hero__who">
        <span>Full-stack web developer in Athens.</span> I build web apps, run them on my own server, and I’m
        looking for my first developer role.
      </p>
      {/* On a wide screen the buttons go on with the sentence, in the same large type. On a phone they
          stand side by side at the bottom, near the thumb. */}
      <p className="hero__actions">
        <PillLink href="#work">See my projects</PillLink>
        <span className="wide"> or </span>
        <PillLink href="#assistant" tone="outline">
          <span className="wide">ask my assistant</span>
          <span className="narrow">Ask my assistant</span>
        </PillLink>
      </p>
    </div>
  );
}

function One() {
  return (
    <div className="scene one">
      <div className="one__text">
        <h2 className="story__title">It started with one container.</h2>
        <p>
          I started self-hosting with one container, a box that runs a single app. That’s what made me want to learn
          programming.
        </p>
      </div>
      <div className="one__box">
        <strong>Nextcloud</strong>
        The first container I hosted
      </div>
    </div>
  );
}

function Three() {
  return (
    <div className="scene">
      <h2 className="story__title">
        One became two,
        <br />
        two became three.
      </h2>
      <div className="three">
        <div className="box box--lit" aria-hidden="true">
          Nextcloud
        </div>
        <div className="box" aria-hidden="true" />
        <div className="box" aria-hidden="true" />
        <p>Someone had to keep them all running. That was me, and I wanted to know how they worked.</p>
      </div>
    </div>
  );
}

function Many({ boxes }) {
  return (
    <div className="scene">
      <h2>Now I build what runs inside them.</h2>
      <Boxes {...boxes} />
    </div>
  );
}

/**
 * The scenes lie on top of each other on a stage that stays still while the page scrolls.
 * Without room or with reduced motion, the same scenes stand one below the other.
 */
function MovingStory({ boxes, wide }) {
  const story = useRef(null);
  useStoryMotion(story);
  useStorySwipe(story);
  useFullStop(story, wide);
  return (
    <section id="start" className="story story--moving" ref={story}>
      <div className="stage">
        <Hero />
        <One />
        <Three />
        <Many boxes={boxes} />
        <Movers {...boxes} />
        {wide && (
          <>
            <div className="full-stop full-stop--turn" aria-hidden="true" />
            <div className="full-stop full-stop--ink" aria-hidden="true" />
            <div className="full-stop full-stop--tint" aria-hidden="true" />
          </>
        )}
      </div>
    </section>
  );
}

export default function Story() {
  const { wide, canMove } = useWideEnough();
  const boxes = wide ? WIDE : NARROW;
  // The key builds the stage again when the number of boxes changes.
  if (canMove) return <MovingStory key={boxes.count} boxes={boxes} wide={wide} />;
  return (
    <section id="start" className="story">
      <Hero />
      <One />
      <Three />
      <Many boxes={boxes} />
    </section>
  );
}
