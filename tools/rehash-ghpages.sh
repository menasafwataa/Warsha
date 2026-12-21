#!/bin/bash
# يُعيد حساب بصمة كل ملف في gh-pages ويحدّث الـindex لو المحتوى اتغيّر
# حتى لو الحجم والموديفاي-تايم زي ما هما (نسخة ٦٢٨ → ٦٣٠ نفس الطول، وجيت كان بيسيبها).
set -e
n=0
for f in $(git ls-files); do
  [ -f "$f" ] || continue
  h=$(git hash-object -w "$f")
  cur=$(git rev-parse ":$f" 2>/dev/null || echo none)
  if [ "$h" != "$cur" ]; then
    mode=$(git ls-files -s "$f" | awk '{print $1}')
    git update-index --cacheinfo "$mode" "$h" "$f"
    n=$((n+1))
  fi
done
echo "rehashed=$n"
