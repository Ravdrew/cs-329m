# Final presentation (CS 329M, Team 17)

Slides are due on Canvas as .pptx on **Tue 2026-12-01 at 4:00 pm PT**. The talk is at 6:00 pm on Zoom: **5 minutes, a hard stop including any demo**, then 2 minutes of Q&A.
The deck itself is a Google Slides file; its link is in the team chat and is deliberately not stored here, because this repo is public.

## Files

| File | What it is |
|---|---|
| `script.md` | The speaker script, one section per main slide (12). The speaker notes in the deck are copied from it, so **edit here first** and then update the notes. About 619 spoken words: roughly 4.4 min at 140 wpm, plus handoffs. No live demo, so there's about 30 s of slack; still rehearse once with a stopwatch. Bracketed lines are stage directions, not spoken. |
| `qa-prep.md` | Likely questions with sourced answers. "ASK" means nobody has a sourced answer yet, so don't improvise one on stage. |
| `check_deck.sh` | Run it on the exported .pptx before submitting: `presentation/check_deck.sh deck.pptx`. It fails if any `[VERIFY …]` placeholder is left or slide 1 lacks "Team 17". |

## Story in one paragraph

We build a component graph of Cal.com that a developer can edit to describe a change, then test whether coding agents do better with that edit than with prose. Q1: the hot-started builder gives better coverage, but most of its extra edges are wrong. Q2/Q3: 20 real PRs × 7 inputs × 3 repeats × 2 models.
- **Sonnet** is near its ceiling (91–95% of fair tests for every input).
- **Haiku** scores above its control with every extra input, the graph edit in the prompt the most (about +9 points, much of it one task). Graph edit vs prose intent isn't clearly different, and the graph tools gave no clear gain.
- **Takeaway:** the spec every condition gets already names the functions and paths the tests check, so the "where" is given away. Next: tasks that leave the location out.

## Deck structure

The 12 main slides follow the course's required order: title, motivation, stating intent (#24324), related work, pipeline, worked example, the viewer (a static screenshot), Q1 results, **one PR, seven inputs** (#24324's actual input under each condition, quoted from the prompts `make_prompt.py` builds), Q2/Q3 dot plot, takeaways, references. The backup slides for Q&A follow a "Backup slides" divider.

## No live demo (decided 2026-11-30)

Andres decided against a live demo. Slide 7 is a static screenshot of the viewer with one spoken sentence. To show the viewer to someone after the talk: check out `experiment-prep`, run `cd viewer && npm ci && npm run dev`, and use **Open…** to load `graphs/edits-fresh/24324/edit.yaml` (the `?graph=` URL only serves files at the top level of `graphs/`). Then click **Bookings tRPC router**.

## Still open

- ~~Q2/Q3 numbers~~: checked against `experiments/main/results/*/summary.csv` on `experiment-prep` (2026-11-30). All slide values match; the `[VERIFY]` placeholders are gone. Haiku's two graph-tool rows changed to 0.874 and 0.888 once the last runs finished.
- ~~Strict vs tolerant precision~~: explained in qa-prep (tolerant counts a wrong edge between merged nodes as every pair it spans).
- Caveat now in the slide 10 notes and qa-prep: the graph-in-prompt inputs also carry the whole graph (~4,800 words), so their gain can't yet be put down to the edit itself.
- **Opus results:** the chat mentions Opus runs on 11-29, but `experiment-prep` (5092198) has only Sonnet and Haiku. Are there Opus results to push, and do we want them in the talk?
- Pick the speaker (one per group; Andres offered) and the screen-sharer.
