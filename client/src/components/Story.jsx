import { PillLink, TextLink } from "./Actions.jsx";
import { LINKS } from "../lib/links.js";

const WIDE = { count: 32, lit: { 10: "Glint", 13: "Hermes", 19: "TapStudy", 22: "This site" } };
const NARROW = { count: 20, lit: { 1: "Glint", 7: "Hermes", 8: "TapStudy", 14: "This site" } };

function Boxes({ count, lit, className }) {
  return (
    <div className={`boxes ${className}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={lit[i] ? "box box--lit" : "box"}>
          {lit[i]}
        </div>
      ))}
    </div>
  );
}

export default function Story() {
  return (
    <section id="start" className="story">
      <div className="scene hero">
        <div className="hero__text">
          <h1>It started with one container.</h1>
          <p className="hero__who">
            <span className="hero__name">Charalampos (Haris) Panagopoulos</span>
            Junior full-stack web developer<span className="wide"> in Athens</span>
          </p>
          <p className="hero__intro wide">A container is a box that runs one app. Running my own got me into programming.</p>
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
        <div className="hero__box">
          <strong>Nextcloud</strong>
          My files, off Google Drive
        </div>
      </div>

      <div className="scene wide">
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

      <div className="scene">
        <h2>Now I build what runs inside them.</h2>
        <p className="story__note narrow">A container is a box that runs one app. My first became two, then three.</p>
        <Boxes {...WIDE} className="wide" />
        <Boxes {...NARROW} className="narrow" />
      </div>
    </section>
  );
}
