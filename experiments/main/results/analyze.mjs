// Tier-1 (fair-test) pass rates per condition, paired comparisons and a per-task table, from a batch summary.jsonl.
// Usage: node analyze.mjs SUMMARY.jsonl
import fs from 'fs';
const rows = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').map(JSON.parse);
const C = ['prose','prose-brief','prose-intent','text@fresh-brief','text@fresh','tool@fresh-brief','tool@fresh'];
const tasks = [...new Set(rows.map(r => r.task))].sort();
const rate = (p, t) => t ? p / t : null;
const metrics = {
  t1: r => rate(r.tier1_passed, r.tier1_total), t1res: r => r.tier1_resolved ? 1 : 0,
  t12: r => rate(r.tier12_passed, r.tier12_total), f2p: r => rate(r.f2p_passed, r.f2p_total), res: r => r.resolved ? 1 : 0,
  cost: r => r.cost_usd, min: r => r.duration_ms / 60000, tools: r => r.tool_calls, gtools: r => r.graph_tool_calls,
  recall: r => r.file_recall,
};
const mean = a => { a = a.filter(x => x != null && !Number.isNaN(x)); return a.length ? a.reduce((s, x) => s + x, 0) / a.length : null; };
// per task x condition mean, then macro mean over tasks
const cell = {}; for (const t of tasks) for (const c of C) cell[t + c] = rows.filter(r => r.task === t && r.condition === c);
const per = (m, c) => tasks.map(t => mean(cell[t + c].map(metrics[m])));
const out = {};
for (const c of C) { out[c] = {}; for (const m of Object.keys(metrics)) out[c][m] = mean(per(m, c)); }
const f = (x, d = 3) => x == null ? '-' : x.toFixed(d);
console.log('condition'.padEnd(18), 'tier1  t1-solved tier1+2  f2p   resolved  $/run  min  tools graph recall');
for (const c of C) { const o = out[c]; console.log(c.padEnd(18), f(o.t1), ' ', f(o.t1res), '   ', f(o.t12), f(o.f2p), ' ', f(o.res), '   ', f(o.cost, 2), f(o.min, 1).padStart(5), f(o.tools, 1).padStart(5), f(o.gtools, 1).padStart(5), f(o.recall, 2)); }
// paired comparisons on tier1 per task
function cmp(a, b, m = 't1') {
  const A = per(m, a), B = per(m, b); const d = tasks.map((_, i) => A[i] != null && B[i] != null ? B[i] - A[i] : null).filter(x => x != null);
  const win = d.filter(x => x > 1e-9).length, loss = d.filter(x => x < -1e-9).length;
  // bootstrap CI over tasks
  let bs = []; for (let k = 0; k < 4000; k++) { let s = 0; for (let i = 0; i < d.length; i++) s += d[Math.floor(Math.random() * d.length)]; bs.push(s / d.length); }
  bs.sort((x, y) => x - y);
  return `${b.padEnd(17)} vs ${a.padEnd(17)} ${m}: ${(mean(d) >= 0 ? '+' : '') + f(mean(d))}  95% CI [${f(bs[100])}, ${f(bs[3900])}]  better/worse/tie tasks ${win}/${loss}/${d.length - win - loss}`;
}
console.log(`\nPaired by task (macro over ${tasks.length} tasks, tier-1 pass rate):`);
for (const [a, b] of [['prose','prose-brief'],['prose','prose-intent'],['prose-brief','prose-intent'],['prose','text@fresh'],['prose','tool@fresh'],['prose-intent','text@fresh'],['prose-intent','tool@fresh'],['prose-brief','text@fresh-brief'],['prose-brief','tool@fresh-brief'],['text@fresh-brief','text@fresh'],['tool@fresh-brief','tool@fresh'],['text@fresh','tool@fresh'],['text@fresh-brief','tool@fresh-brief']]) console.log(cmp(a, b));
console.log('\nSame on tier1-solved (all tier-1 tests pass):');
for (const [a, b] of [['prose','prose-intent'],['prose','tool@fresh'],['prose-intent','tool@fresh'],['prose-brief','tool@fresh-brief']]) console.log(cmp(a, b, 't1res'));
console.log('\nPer task tier-1 pass rate (mean of 3 repeats):');
console.log('task  '.padEnd(7), C.map(c => c.replace('@fresh', '@').slice(0, 11).padStart(11)).join(''), '  n_t1');
for (const t of tasks) console.log(String(t).padEnd(7), C.map(c => f(mean(cell[t + c].map(metrics.t1)), 2).padStart(11)).join(''), '  ', cell[t + 'prose'][0]?.tier1_total);
const lim = rows.filter(r => r.status !== 'completed'); console.log('\nNot completed:', lim.map(r => `${r.task} ${r.condition} r${r.repeat} ${r.status}`).join('; '));
