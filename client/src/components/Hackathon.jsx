import { PillLink, TextLink } from "./Actions.jsx";
import Rank from "./Rank.jsx";
import Title from "./Title.jsx";
import { usePlay } from "../hooks/usePlay.js";
import { LINKS } from "../lib/links.js";

/** Who does what inside the agent. The text is there from the start, and only the lines above it are drawn. */
function Roles() {
  const [ref, play] = usePlay();
  return (
    <ul className="roles wide" ref={ref} data-play={play}>
      <li>
        <h3>Code calculates.</h3>
        <p>Every metric comes from code, because language models make arithmetic mistakes.</p>
      </li>
      <li>
        <h3>The model judges.</h3>
        <p>It reads the request, weighs the evidence and picks which ads to fund.</p>
      </li>
      <li>
        <h3>Code has the last word.</h3>
        <p>A plan that breaks a rule goes back to the model. If it is still wrong, code removes the bad part.</p>
      </li>
    </ul>
  );
}

export default function Hackathon() {
  return (
    <div className="block hackathon">
      <div className="split">
        <div>
          <p className="eyebrow">HackerRank Orchestrate, December 2026</p>
          <Title>An agent that decides where the next ad dollar goes.</Title>
        </div>
        <div className="hackathon__text wide">
          <p>
            500 client requests, each with a budget, spend caps and a limit to protect. Money the evidence does not
            support stays unallocated.
          </p>
          <p className="quiet">
            I built it in under 7 of the 24 hours allowed, using Claude Code: I made the architecture and design
            decisions, and had it implement and test them.
          </p>
        </div>
      </div>

      <div className="stats">
        <p>
          <Rank top={12} />
          #534 of 4,459, and a <b className="result">Bronze</b> achievement on HackerRank
        </p>
        <p className="wide">
          <strong>36 / 37</strong>
          labelled samples with exact allocations
        </p>
        <p className="wide">
          <strong>42 / 42</strong>
          prompt-injection runs resisted
        </p>
      </div>

      <p className="narrow">
        Code calculates, the model judges, and code checks every rule. Built with Claude Code in under 7 of the 24 hours.
      </p>

      <Roles />

      <div className="actions">
        <PillLink href={LINKS.budgetAgent.repo} of="the ad budget agent">
          GitHub
        </PillLink>
        <TextLink href={LINKS.budgetAgent.decisions} of="the ad budget agent">
          20 decision records
        </TextLink>
      </div>

      <div className="ghost">
        <div>
          <h3>Ghost Data</h3>
          <p className="quiet wide">
            My first Orchestrate, in October: an agent that checks whether deleted customer data is really gone.
            25.2&nbsp;/&nbsp;30 on the output, with zero npm dependencies.
          </p>
          <p className="quiet narrow">My first Orchestrate, in October.</p>
        </div>
        <TextLink href={LINKS.ghostData.repo} of="Ghost Data">
          GitHub
        </TextLink>
      </div>
    </div>
  );
}
