import { useRef } from "react";
import { PillLink, TextLink } from "./Actions.jsx";
import Title from "./Title.jsx";
import { useStoryMotion } from "../hooks/useStoryMotion.js";
import { useWideEnough } from "../hooks/useWideEnough.js";
import { LINKS } from "../lib/links.js";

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
                {i === 0 && <span>The first container I hosted</span>}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/** Who I am comes first, and the story of the containers after it. */
function Hero() {
  return (
    <div className="scene hero">
      <div className="hero__text">
        <Title as="h1">{"Hi, I’m Haris.\nI build web apps and run them on my own server."}</Title>
        <p className="hero__who">
          <span className="hero__name">Charalampos (Haris) Panagopoulos</span>
          Junior full-stack web developer<span className="wide"> in Athens</span>
        </p>
        <p className="hero__intro wide">
          I came to programming from customer and technical support, and I’m looking for my first developer role.
        </p>
        <div className="hero__actions">
          <PillLink href="#work">See my projects</PillLink>
          <PillLink href="#assistant" tone="outline" className="narrow">
            Ask the assistant
          </PillLink>
          <TextLink href="#assistant" className="wide">
            Ask the assistant
          </TextLink>
          <TextLink href={LINKS.github} className="wide">
            GitHub
          </TextLink>
        </div>
      </div>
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
function MovingStory({ boxes }) {
  const story = useRef(null);
  useStoryMotion(story);
  return (
    <section id="start" className="story story--moving" ref={story}>
      <div className="stage">
        <Hero />
        <One />
        <Three />
        <Many boxes={boxes} />
        <Movers {...boxes} />
      </div>
    </section>
  );
}

export default function Story() {
  const { wide, canMove } = useWideEnough();
  const boxes = wide ? WIDE : NARROW;
  // The key builds the stage again when the number of boxes changes.
  if (canMove) return <MovingStory key={boxes.count} boxes={boxes} />;
  return (
    <section id="start" className="story">
      <Hero />
      <One />
      <Three />
      <Many boxes={boxes} />
    </section>
  );
}
