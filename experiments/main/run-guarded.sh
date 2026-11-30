#!/bin/bash
# Run the remaining runs of a matrix only while the machine is quiet. Wait for load < 25 over 5 straight minutes;
# run a pass; if 4 errors in a row appear, stop the pass, restore workers, wait for quiet again. Up to 8 passes.
# Usage: run-guarded.sh RUNS_DIR [LOG]   (LOG defaults to RUNS_DIR/guarded.log; run it with nohup caffeinate -i ...)
# Built after the Haiku rerun: closing the laptop lid sleeps the machine and every run in flight fails with
# "Connection error." / "Request timed out."; this pauses on such a streak instead of burning the whole pass.
ROOT=$(cd "$(dirname "$0")/../.." && pwd); OUT=${1:?usage: run-guarded.sh RUNS_DIR}; LOG=${2:-$OUT/guarded.log}; PY=${PY:-$HOME/q2q3-venv/bin/python}
exec >> "$LOG" 2>&1   # the error-streak check reads this log
restore() { node -e 'for (const w of require(process.argv[1]).workers) console.log(w.pilotDir + " " + w.pilotPrivate)' $OUT/matrix.json |
  while read -r D P; do (cd $ROOT && PILOT_DIR=$D PILOT_PRIVATE=$P "$PY" q2q3-tools/harness.py restore 0 >/dev/null 2>&1); done; }
waitquiet() { ok=0; while [ $ok -lt 5 ]; do l=$(sysctl -n vm.loadavg | awk '{print int($2)}'); if [ "$l" -lt 25 ]; then ok=$((ok+1)); else ok=0; fi; sleep 60; done; }
for pass in 1 2 3 4 5 6 7 8; do
  waitquiet
  start=$(wc -l < $LOG)
  echo "=== guarded pass $pass start $(date) load $(sysctl -n vm.loadavg)"
  (cd $ROOT && experiments/main/run-main.sh $OUT) &
  RM=$!
  while kill -0 $RM 2>/dev/null; do
    sleep 30
    if tail -n +$start $LOG | grep -E "completed,|error," | tail -4 | grep -c "error," | grep -q '^4$'; then
      echo "=== guarded pass $pass: 4 errors in a row, pausing $(date) load $(sysctl -n vm.loadavg)"
      pkill -f "run-main.sh $OUT"; pkill -9 -f "batch.mjs --matrix $OUT"; sleep 5; restore; break
    fi
  done
  wait $RM 2>/dev/null
  left=$(node -e 'const fs=require("fs"),p=require("path");let n=0;for(const t of fs.readdirSync(process.argv[1])){if(!/^\d+$/.test(t))continue;for(const r of fs.readdirSync(p.join(process.argv[1],t))){const f=p.join(process.argv[1],t,r,"run.json");if(!/\.error-/.test(r)&&fs.existsSync(f)&&JSON.parse(fs.readFileSync(f)).status!=="error")n++}}const m=require(process.argv[1]+"/matrix.json");console.log(m.tasks.length*m.conditions.length*m.repeats-n)' $OUT)
  echo "=== guarded pass $pass end $(date): $left runs left"
  [ "$left" -le 0 ] && break
  grep -q "no more runs start" <(tail -n +$start $LOG) && { echo "=== budget reached"; break; }
done
echo "=== guarded all done $(date)"
