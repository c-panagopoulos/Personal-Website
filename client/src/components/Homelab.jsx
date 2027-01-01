import { useCallback, useEffect, useState } from "react";
import { PillLink, TextLink } from "./Actions.jsx";
import Stop from "./Stop.jsx";
import { useGravity } from "../hooks/useGravity.js";
import { usePlay } from "../hooks/usePlay.js";
import { LINKS } from "../lib/links.js";

const CHECK = [
  ["Find", "Vulnerabilities, errors and old versions."],
  ["Decide", "Fixed rules in code choose what matters."],
  ["Explain", "A local model with no tools writes it in plain words."],
  ["Approve", "A notification on my phone, with a button."],
  ["Upgrade", "Backup first. If it fails, the old version and data come back."],
];

/** One square of the drawing: its column and row on the grid of four by three, and how it looks. */
const Square = ({ x, y, look }) => <rect className={look} x={x * 18} y={y * 18} width="14" height="14" rx="3" />;
const GRID = Array.from({ length: 12 }, (_, i) => [i % 4, Math.floor(i / 4)]);

/**
 * One finding on its way through the morning, with the squares of the containers above. Many are found, the
 * rules keep one, the model puts it in words, I approve it on my phone, and the new
 * version goes next to the old one, which is kept.
 */
const DRAWINGS = {
  Find: GRID.map(([x, y]) => <Square key={`${x}${y}`} x={x} y={y} look="is-found" />),
  Decide: GRID.map(([x, y]) => <Square key={`${x}${y}`} x={x} y={y} look={x === 2 && y === 1 ? "is-it" : "is-out"} />),
  Explain: (
    <>
      <Square x={0} y={1} look="is-it" />
      <path className="is-words" d="M26 9h56M26 25h66M26 41h38" />
    </>
  ),
  Approve: (
    <>
      <rect className="is-edge" x="1" y="-1" width="32" height="52" rx="6" />
      <rect className="is-it" x="10" y="9" width="14" height="14" rx="3" />
      <rect className="is-button" x="7" y="33" width="20" height="9" rx="4.5" />
    </>
  ),
  Upgrade: (
    <>
      <rect className="is-edge" x="1" y="9" width="32" height="32" rx="6" />
      <rect className="is-it" x="42" y="8" width="34" height="34" rx="7" />
    </>
  ),
};

// How wide each drawing is, so that it stands in the middle above its text.
const WIDTHS = { Find: 68, Decide: 68, Explain: 94, Approve: 34, Upgrade: 77 };

const INFECTED_AFTER = 2300; // ms, when every box has landed and lies still

/** Every box falls a little differently, but the same way on every visit. */
const fall = (i) => ({ "--delay": `${((i * 37) % 60) / 100}s`, "--tilt": `${((i * 53) % 40) - 20}deg` });

function Room({ name, who, via, children, boxes = 0, apps = [], infected }) {
  return (
    <div className="room">
      <div className={apps.length ? "room__boxes" : "room__boxes wide"} aria-hidden="true">
        {apps.map((app, i) => (
          <span key={app} className="room__app" style={fall(i)}>
            {app}
          </span>
        ))}
        {infected !== undefined && (
          <span className="room__package" style={fall(3)} data-bad={infected ? "" : undefined}>
            {infected ? "Bad package" : "npm install"}
          </span>
        )}
        {Array.from({ length: boxes }, (_, i) => (
          <span key={i} style={fall(i)} />
        ))}
      </div>
      <h4>{name}</h4>
      <dl className="room__access">
        <div>
          <dt>Accessible to</dt>
          <dd>{who}</dd>
        </div>
        <div>
          <dt>Through</dt>
          <dd>{via}</dd>
        </div>
      </dl>
      <p className="quiet wide" data-hidden={infected === false ? "" : undefined}>
        {children}
      </p>
    </div>
  );
}

export default function Homelab() {
  const [server, play] = usePlay();
  const [infected, setInfected] = useState(play === undefined);
  const [blocked, setBlocked] = useState(false);
  const gravity = useGravity(server, play, useCallback(() => setBlocked(true), []));

  // A package in the development container turns out to be bad, and the visitor can try to spread it.
  useEffect(() => {
    if (play !== "go") return;
    const timer = setTimeout(() => setInfected(true), INFECTED_AFTER);
    return () => clearTimeout(timer);
  }, [play]);

  return (
    <section id="homelab" className="block homelab">
      <div className="split split--end">
        <h2>
          One small server that runs my <Stop>projects</Stop>
        </h2>
        <p className="quiet wide">
          A Dell OptiPlex Micro with 16 GB of memory, behind a UPS. My previous mini PC froze six times and left nothing
          in the logs, so I moved everything here.
        </p>
      </div>

      <div className="server" ref={server} data-play={play} data-gravity={gravity}>
        <div className="server__head">
          <h3>My home server</h3>
          <span className="quiet wide">Debian 13, Incus, Docker</span>
        </div>
        <div className="server__rooms">
          <Room name="Public projects" who="Visitors" via="Cloudflare Tunnel" apps={["Glint", "Hermes", "TapStudy", "This site"]}>
            Their own container and network, with no port open on my router.
          </Room>
          <Room name="Development" who="Only me" via="VS Code tunnel" infected={infected} boxes={1}>
            Kept apart, so a bad package cannot reach my files.
          </Room>
          <Room name="Personal services" who="Only me" via="Tailscale" boxes={12}>
            Files, passwords, automations and the local model.
          </Room>
        </div>
        <div className="server__foot quiet">
          <span>If a public project is hacked, the attacker reaches nothing else.</span>
          {gravity === "on" && (
            <span className="server__dare" role="status" data-hidden={infected ? undefined : ""}>
              {blocked ? "Blocked. It can’t reach my files from there." : "Try to drag the bad package out."}
            </span>
          )}
        </div>
      </div>

      <div className="check wide">
        <h3>
          Every morning my server checks itself.
          <br />
          Code decides, the model explains, I approve.
        </h3>
        <ol>
          {CHECK.map(([name, text]) => (
            <li key={name}>
              <svg viewBox={`0 -2 ${WIDTHS[name]} 54`} aria-hidden="true">
                {DRAWINGS[name]}
              </svg>
              <strong>{name}</strong>
              {text}
            </li>
          ))}
        </ol>
      </div>
      <p className="check-short narrow">
        Every morning my server checks itself. Code decides, a local model explains, and I approve the fix from my phone.
      </p>

      <div className="actions">
        <PillLink href={LINKS.homelab.repo} of="the homelab">
          GitHub
        </PillLink>
        <TextLink href={LINKS.homelab.decisions} of="the homelab">
          6 decision records
        </TextLink>
      </div>
    </section>
  );
}
