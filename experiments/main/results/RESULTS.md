# Main run results: Sonnet 5.5 and Haiku 5.5

Two complete runs of the same matrix, at commit c01070b: 20 PRs × 7 conditions × 3 repeats = 420 runs per model.
Chain graphs and codegraph-intent were left out (see `../RUN-PLAN.md`).

| | Sonnet (`claude-sonnet-5-5`) | Haiku (`claude-haiku-5-5`) |
|---|---|---|
| Finished | 2026-11-28 | 2026-11-30 |
| Effort | medium | medium |
| Per-run limits | 45 min, 300 tool calls, $1 | 120 min, 1000 tool calls, $3 |
| Runs scored | 420 | 420 |
| Cost of scored runs | $80.68 | $63.48 |
| Runs that stopped on a limit (scored as they stood) | 4 (all 30354, $1 cap) | 1 (27208) |

Errored attempts (API timeouts, connection errors when the laptop slept, one credit outage) were set aside and
redone; they are not in the summaries. Each model's total spend was a little higher than the scored cost.

**Conditions:** `prose` = PR description + spec (control); `-brief` = plus a 1-3 sentence developer brief;
`-intent` = plus the long prose intent; `text@fresh` = plus the graph edit rendered as text; `tool@fresh` = the
graph edit behind MCP tools; `*-brief` graph arms carry brief-level notes on the same graph edit.

**Test tiers** (`q2q3-tools/TEST-FAIRNESS.md`): *fair tests* (tier 1) follow from the description, spec or base
code; *tier 2* tests have more than one valid reading; unfair tests are excluded.

All rates are a mean over the 3 repeats per task, then a mean over tasks. Comparisons are paired by task with a
95% bootstrap interval over tasks.

## Fair tests (tier 1, 20 tasks)

| Condition | Sonnet | Haiku | Haiku: all fair tests pass |
|---|---|---|---|
| prose | 0.921 | **0.815** | 0.53 |
| prose-brief | 0.921 | 0.887 | 0.58 |
| prose-intent | **0.945** | 0.875 | 0.52 |
| text@fresh-brief | 0.935 | 0.904 | 0.60 |
| text@fresh | 0.938 | **0.910** | 0.63 |
| tool@fresh-brief | 0.914 | 0.874 | 0.58 |
| tool@fresh | 0.934 | 0.888 | 0.57 |

**Sonnet:** every condition is between 0.91 and 0.95, and 10 of 20 tasks score 1.00 in every condition. Only
text@fresh-brief vs prose-brief (+1.4 points, CI [+0.2, +2.9]) excludes zero out of 13 comparisons.

**Haiku:** the spread is three times wider.
- text@fresh vs prose: **+9.4 points, CI [+0.9, +21.4]**, better on 10 tasks, worse on 4.
- prose-brief vs prose: +7.2 points, CI [+0.3, +18.2].
- tool@fresh vs prose: +7.3 points, CI [−3.1, +20.7]; every other comparison also straddles zero, including
  graph vs prose-intent, text vs tool, and brief vs full notes.
- Much of the prose deficit is one task: on 22024, prose fails both fair tests in all 3 runs, while every other
  condition passes them (Sonnet's prose also fails there once). Without 22024, prose is about 0.86 and text@fresh
  about 0.90.

## Tier 2 (11 tasks with tier-2 tests)

| Condition | Sonnet | Haiku |
|---|---|---|
| prose | 0.345 | 0.410 |
| prose-brief | 0.297 | 0.414 |
| prose-intent | 0.260 | 0.340 |
| text@fresh-brief | 0.288 | 0.341 |
| text@fresh | 0.375 | 0.304 |
| tool@fresh-brief | 0.276 | 0.327 |
| tool@fresh | 0.281 | 0.294 |

No added input helps here. For Haiku the order flips from tier 1: plain prose is best and the graph arms are
worst. Only tool@fresh vs prose (−11.6 points, CI [−25.4, −0.6]) and text@fresh-brief vs prose-brief (−7.3, CI
[−16.0, −0.0]) reach the edge of zero. With 11 tasks this is weak evidence.

## Tool calls per run

| | Sonnet | Haiku |
|---|---|---|
| Median | 8-10 | 30-37 |
| 90th percentile | 17-23 | 57-82 |
| Max | 49 | 125 |
| Graph-tool calls in the tool arms | 1.0 | 1.1-1.4 |

Both models use the graph tools as a single fetch of the requested change (`get_requested_change`); they almost
never call `get_node` or browse the graph. Haiku explores the repository 3-4× more than Sonnet.

## Takeaways

1. On fair tests, the weaker model gains more from extra input. Haiku with the graph edit as text beats Haiku with
   only the PR description by about 9 points; Sonnet is at the ceiling either way.
2. The graph edit does not beat the long prose intent for either model, and the tool form does not beat the text
   form; agents treat the tools as one fetch.
3. Nothing helps on tier-2 tests; for Haiku, extra detail may slightly hurt there.

## Files

- `sonnet/`, `haiku/`: `summary.jsonl` / `summary.csv` (one row per run), `results.txt` (tier 1, paired
  comparisons, per-task table), `tier2-and-tools.txt` (tier 2, its comparisons, tool-call distribution).
- `analyze.mjs SUMMARY.jsonl` makes `results.txt`; `analyze-extra.mjs SUMMARY.jsonl` makes `tier2-and-tools.txt`.
  The bootstrap is random, so intervals move by about ±0.005 between runs.
- `../run-guarded.sh RUNS_DIR` reruns the remaining runs of a matrix, pausing on error streaks (for example when
  the laptop sleeps) and waiting for low load.
