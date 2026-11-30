// Tier-2 pass rates and tool-call distribution per condition, from a batch summary.jsonl.
// Usage: node analyze-extra.mjs SUMMARY.jsonl
// Tier 2 = tests with more than one valid reading (tier12 minus tier1). Rates are a mean over repeats per task,
// then a mean over the tasks that have tier-2 tests. Paired comparisons use a bootstrap over those tasks.
import fs from 'fs';

const C = ['prose', 'prose-brief', 'prose-intent', 'text@fresh-brief', 'text@fresh', 'tool@fresh-brief', 'tool@fresh'];
const rows = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').map(JSON.parse).filter(r => r.status !== 'error');
const nn = a => a.filter(x => x != null && !Number.isNaN(x));
const mean = a => { a = nn(a); return a.length ? a.reduce((s, x) => s + x, 0) / a.length : null; };
const f = (x, d = 3) => x == null ? '-' : x.toFixed(d);

const t2 = r => {
  const total = r.tier12_total - r.tier1_total;
  return total > 0 ? (r.tier12_passed - r.tier1_passed) / total : null;
};
const tasks = [...new Set(rows.filter(r => t2(r) != null).map(r => r.task))].sort();
const per = c => tasks.map(t => mean(rows.filter(r => r.task === t && r.condition === c).map(t2)));

console.log(`Tier 2 (${tasks.length} tasks with tier-2 tests)`);
for (const c of C) console.log(c.padEnd(18), f(mean(per(c))));

console.log('\nper task:');
console.log('task'.padEnd(8), C.map(c => c.replace('fresh-brief', '-brief').padStart(13)).join(''));
for (const [i, t] of tasks.entries()) console.log(String(t).padEnd(8), C.map(c => f(per(c)[i], 2).padStart(13)).join(''));

function cmp(a, b) {
  const A = per(a), B = per(b);
  const d = tasks.map((_, i) => A[i] != null && B[i] != null ? B[i] - A[i] : null).filter(x => x != null);
  const bs = [];
  for (let k = 0; k < 4000; k++) {
    let s = 0;
    for (let i = 0; i < d.length; i++) s += d[Math.floor(Math.random() * d.length)];
    bs.push(s / d.length);
  }
  bs.sort((x, y) => x - y);
  const m = mean(d);
  console.log(b.padEnd(17), 'vs', a.padEnd(14), (m >= 0 ? '+' : '') + f(m), `95% CI [${f(bs[100])}, ${f(bs[3900])}]`,
    `better/worse ${d.filter(x => x > 1e-9).length}/${d.filter(x => x < -1e-9).length}`);
}
console.log('\nPaired by task, tier 2:');
for (const [a, b] of [['prose', 'prose-brief'], ['prose', 'prose-intent'], ['prose', 'text@fresh'], ['prose', 'tool@fresh'],
  ['prose-intent', 'text@fresh'], ['prose-intent', 'tool@fresh'], ['prose-brief', 'text@fresh-brief'], ['prose-brief', 'tool@fresh-brief']]) cmp(a, b);

console.log('\nTool calls per run (all tools), and graph-tool calls per run');
console.log('condition'.padEnd(18), 'runs  min  p25 median  p75  p90  max  mean | graph mean');
const q = (a, p) => a[Math.min(a.length - 1, Math.floor(p * a.length))];
for (const c of C) {
  const R = rows.filter(r => r.condition === c);
  const a = R.map(r => r.tool_calls).sort((x, y) => x - y);
  console.log(c.padEnd(18), String(a.length).padStart(4), ...[a[0], q(a, .25), q(a, .5), q(a, .75), q(a, .9), a[a.length - 1]].map(x => String(x).padStart(4)),
    f(mean(a), 1).padStart(6), '|', f(mean(R.map(r => r.graph_tool_calls || 0)), 2));
}
