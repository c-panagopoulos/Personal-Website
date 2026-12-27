# Campaign Budget Agent (the ad budget agent)

The Campaign Budget Agent is an AI agent that decides where a marketing agency's next ad dollar should go, and proves every number it uses. I built it in under 7 hours during the 24-hour HackerRank Orchestrate hackathon of December 2026. GitHub: https://github.com/c-panagopoulos/campaign-budget-agent.

## Quick answers

Q: What is the Campaign Budget Agent? A: The Campaign Budget Agent is my project for HackerRank Orchestrate in December 2026. For each of 500 client requests it decides which ad to fund, where to run it and how much it gets, within the budget, the spend caps and a limit the client wants to protect.

Q: What was your result with the ad budget agent in HackerRank Orchestrate? A: The ad budget agent finished #534 of 4,459, in the top 12%, with a Bronze achievement. It scored 27.0 out of 30 for the code and 24.3 out of 30 for the output.

Q: Did you write the ad budget agent yourself? A: I decided the architecture and the design of the ad budget agent, and I had Claude Code implement, test and check it. The development transcript was part of the judging.

Q: What tech stack does the ad budget agent use? A: The Campaign Budget Agent uses Node.js 24 with its built-in SQLite, Zod, and the Claude API. Claude Haiku 5.5 runs the agent, and Claude Sonnet 5.5 describes the ad images and works as a judge in the evaluation.

Q: Why did you choose Haiku for the ad budget agent? A: I measured it. Haiku 5.5 and Sonnet 5.5 both got 27 of 27 exact allocations on the development samples, but Sonnet cost about 12 times more. A request costs about $0.006 with Haiku.

Q: Is there a live demo of the ad budget agent? A: No. It needs the dataset of the challenge, which belongs to HackerRank and is not in my repository. The code and 20 decision records are on GitHub.

Q: What is the weakest part of the ad budget agent? A: The ad budget agent is sometimes too cautious and leaves money unallocated while an option still had room. No rule was broken in the 500 cases, but that does not prove that every choice was the best one.

Q: How did you do in the HackerRank hackathons? A: My best result is from December 2026, when the Campaign Budget Agent finished #534 of 4,459, in the top 12%, with a Bronze achievement. That ranking is only for the Campaign Budget Agent. For Ghost Data, from October 2026, the result I share is its score of 25.2 out of 30 for the output, not a ranking.

Q: How many hackathons have you done? A: Two, both HackerRank Orchestrate. In October 2026 I built Ghost Data, a deletion-audit agent, and in December 2026 the Campaign Budget Agent, which finished in the top 12%.

## How the ad budget agent works

The idea of the Campaign Budget Agent is that code calculates, the model judges, a verifier enforces the rules, and when in doubt nothing is spent. Code computes every metric, because language models make arithmetic mistakes. The model reads the request, weighs the evidence and chooses, with 13 read-only tools. Then a verifier in code checks budget, eligibility, caps and limits.

If the plan breaks a rule, the model gets the errors and can correct it, at most two times. If it is still wrong, code removes the bad rows. If nothing is safe, the agent funds nothing and explains why. Missing or pending evidence never funds an ad, however good it looks.

## How I tested the ad budget agent

The ad budget agent matched the exact allocations in 36 of the 37 labelled samples. In 42 of 42 prompt-injection runs the decision stayed correct and nothing leaked into the output. It also has 32 unit tests that use a scripted fake model.

## What I learned from the ad budget agent

My favourite bug in the ad budget agent was that it funded an ad that passed every numeric check, although the client had a written condition that the ad did not meet. My own tool had labelled the ad "qualifies", which sounded like a final verdict, so the model trusted it. I renamed the label to "passes the numeric checks", and that fixed it. Tool output is part of the prompt.

The feedback from my first Orchestrate also shaped it. That project had a verifier that only logged problems, so in this one the verifier blocks them.
