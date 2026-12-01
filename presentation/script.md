# Speaker script: final talk (5 minutes)

Draft 2026-11-30. The speaker notes in the FINAL deck are filled from this file, so edit here and then re-sync the notes.
Each section is the notes for one slide. Bracketed lines are stage directions, not spoken.
Target: about 700 spoken words, which is about 5 minutes at 140 words a minute.

## 1. Title
We're Team 17. We built a graph of Cal.com, a real open-source scheduling app, that a developer can edit to describe a change, and we tested whether coding agents do better with that edit than with prose.

## 2. Motivation
Two problems motivate this. Understanding code is most of the job: in Xia and colleagues' field study of 78 professional developers, 58 percent of their time went to program comprehension. And to hand a change to an agent, you either write a spec so detailed it's programming, or type a one-liner and let it guess. We test the second problem.

## 3. Stating intent today
Here's a real change from our benchmark, Cal.com pull request 24324: let a host report a booking. The full spec on the left is close to writing the code. The short prompt, "add a report button", leaves out that reporting must also cancel the booking through the existing cancel flow. We propose stating the structure as a graph edit, with prose for the details.

## 4. Related work
DeepWiki and Understand-Anything let people browse code graphs, but not edit them. CodeGraph, RepoGraph and LocAgent give agents the code as it is, not the change you want. Kiro and Spec Kit capture intent in prose, kept in sync by hand.

## 5. Pipeline
We keep a component graph of the repository as a YAML file. Q1: which builder makes a good graph? A developer edits it in our viewer. Q2: should the agent get the edit as text in the prompt or through graph tools? Q3: how does that compare with prose?

## 6. Worked example
Here's 24324 as a graph edit: green is new, amber is changed, grey is already there. The edge from reportBooking to the cancel endpoint is exactly the wiring a short prompt leaves out.

## 7. Demo (backup screenshot: the viewer)
[Live demo, 25 seconds at most. Before the talk: check out the experiment-prep branch, run the viewer (cd viewer && npm ci && npm run dev), then use Open… to load graphs/edits-fresh/24324/edit.yaml. The ?graph= URL only serves files at the top level of graphs/, so use Open…. On stage: click "Bookings tRPC router", which is marked modify, to show its note to the agent and the new nodes around it. If anything stalls, stay on this slide; it's a screenshot of the same view.]
Here's the same pull request in our viewer. The router is marked modify, with a note to the agent, and the new dialog, access service and report model hang off it.

## 8. Q1 results
For Q1 we scored both builders against a reference graph we built by hand. Under strict matching both recover only 10 to 14 percent of its edges, and more than half of hot-started's edges are wrong. Where it does help is grouping files and coverage: it found a changed file for 18 of the 19 booking pull requests.

## 9. The seven inputs (PR 24324)
Back to pull request 24324: here's what the agent actually got. Every input starts with the PR description and a spec of the interfaces the tests call, so even the control is far more than a one-line prompt. Then we add prose, the graph edit in the prompt, or the edit behind graph tools, each short or full. Look at the cancel step: the brief just says cancel it; even the short graph edit names the cancel service.

## 10. Q2 and Q3 results
We ran these seven inputs on 20 real Cal.com pull requests, three repeats, two models. Sonnet is near its ceiling: every input passes 91 to 95 percent of the fair tests. Haiku spreads out: every extra input scores above the control, the graph edit in the prompt by the most, about 9 points. But much of that is one task, and that input also carries the whole graph, so we can't yet separate the edit from the extra context. Graph versus prose intent isn't settled, and the graph tools gave no clear gain.

## 11. Takeaways
What worked: a real-PR benchmark, inputs drafted without the solution, and 840 scored runs. What didn't: graph tools, and extra input for Sonnet; and we picked tasks that suit graph edits, which favours us. What we learned: Sonnet's control already passes 92 percent, partly because the spec names the functions and paths the tests check, so the "where" is given away. Next: tasks that leave the location out, and a study with developers. Thank you.

## 12. References
[Go back to the results chart for questions.]