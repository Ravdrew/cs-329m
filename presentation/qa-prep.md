# Likely questions (from review rounds 01–02)

Each answer cites its source. "ASK" means nobody has a sourced answer yet: don't improvise one on stage.

| Question | Answer | Source |
|---|---|---|
| Is the graph edit better than prose, not just the control? | Not clearly. For Haiku, graph edit vs prose intent straddles zero. Every extra input beat the control; the graph edit gained the most. | Andres's 11-30 summary |
| Isn't +9 points driven by one task? | Partly. On #22024 the control fails both fair tests in all 3 runs. Without that task it's 0.86 vs 0.90: smaller, but not zero. | same |
| Why did Sonnet show nothing? | Its control already passes 92% of fair tests. The spec, written from the hidden tests, names the functions and paths, so there's little left for structure to add. | RUN-PLAN.md "Inputs are solution-blind" |
| Did the inputs leak the solution? | Nobody who drafted them opened the PR diff, the post-merge code or the test bodies. Names like BookingAccessService come from the spec, which every condition gets, including the control. The PR description's author did know the solution. | RUN-PLAN.md |
| Which graph did the agents get? | "Fresh" graphs built from the code at each task's base commit, not the hand-built reference shown on slide 6. | RUN-PLAN.md "Inputs" table |
| Why these 20 tasks? Isn't that biased? | Of 47 PRs checked, 37 pass the fail-to-pass check, and we picked 20 that read naturally as graph edits. Yes, that favours graph edits, and it's a limitation. | docs/benchmark-pr-audit.md, slide 22 |
| Who decided which tests are "fair"? | A two-reviewer labelling of the hidden tests (TEST-FAIRNESS.md, PR #15). Tier 1 = 237 tests that are solvable from the spec. | RUN-PLAN.md "Scoring" (ASK Joseph or Andres for the details) |
| Why is strict precision higher than tolerant on slide 8? | ASK whoever ran the Q1 scorer. The numbers are confirmed but the log doesn't explain them. | Q1-DECISIONS.md 2026-10-30 entry |
| Which model versions? | ASK Andres. | — |
| Why wasn't the image channel run? | ASK the team. | — |
| Cost? | Sonnet: graph edit in the prompt costs $0.26–0.28 per run vs $0.15 for the control, with no clear gain. Haiku: $62.53 for 418 runs. | Andres's summaries |
| Why not test against a one-line prompt, as on slide 3? | Every condition, including the control, gets the PR description plus the spec, so we measure what the graph adds on top of a strong baseline. That's a harder test than beating a one-liner. | RUN-PLAN.md "Conditions" |
| Q1 says 19 PRs, Q2/Q3 says 20 tasks. Same set? | No. Q1's last row uses the 19 benchmark PRs that change booking files; Q2/Q3 uses the 20 recommended fail-to-pass PRs. | Q1 slide caption, benchmark-pr-audit.md |
