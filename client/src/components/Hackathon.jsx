import { PillLink, TextLink } from "./Actions.jsx";
import { LINKS } from "../lib/links.js";

const STEPS = [
  { name: "Request", text: "A client’s budget" },
  { name: "Calculate", text: "Code does the numbers" },
  { name: "Judge", text: "The model picks what to fund", model: true },
  { name: "Verify", text: "Code checks every rule" },
  { name: "Plan", text: "Or no spend, if nothing is safe" },
];

function Flow() {
  return (
    <div className="flow wide">
      <ol>
        {STEPS.map((step) => (
          <li key={step.name} className={step.model ? "flow__step flow__step--model" : "flow__step"}>
            <strong>{step.name}</strong>
            {step.text}
          </li>
        ))}
      </ol>
      <p className="flow__loop">
        <span className="sr-only">From Verify back to Judge: </span>Rule broken? Fix it.
      </p>
    </div>
  );
}

export default function Hackathon() {
  return (
    <div className="block hackathon">
      <div className="split">
        <div>
          <p className="eyebrow">HackerRank Orchestrate, December 2026</p>
          <h2>An agent that decides where the next ad dollar goes.</h2>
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
          <strong className="result">Top 12%</strong>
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

      <Flow />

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
