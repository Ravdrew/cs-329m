#!/usr/bin/env bash
# Fails loudly if an exported .pptx still has unresolved [VERIFY ...] tags or is missing the team number.
# Usage: presentation/check_deck.sh path/to/deck.pptx
set -euo pipefail
deck="${1:?usage: check_deck.sh deck.pptx}"
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
unzip -q "$deck" 'ppt/slides/*.xml' -d "$tmp"
fail=0
hits=$(cat "$tmp"/ppt/slides/*.xml | sed 's/<[^>]*>//g' | grep -o '\[VERIFY[^]]*\]' || true)
if [ -n "$hits" ]; then echo "FAIL: unresolved tags:"; echo "$hits" | sed 's/^/  /'; fail=1; fi
if ! sed 's/<[^>]*>//g' "$tmp/ppt/slides/slide1.xml" | grep -q 'Team 17'; then echo "FAIL: 'Team 17' not on slide 1"; fail=1; fi
n=$(ls "$tmp"/ppt/slides/slide*.xml | wc -l | tr -d ' ')
echo "slides: $n"
[ $fail -eq 0 ] && echo "OK: no [VERIFY] tags, team number present" || exit 1
