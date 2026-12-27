#!/usr/bin/env bash
# النشر كله بأمر واحد وبوابات بتوقف النشر بدل ما تعدّي بالغلط:
#   ١ بناء الحزمة  ٢ كل التستات  ٣ نسخ بالبصمة  ٤ مسح كامل للملفات
#   ٥ لمس الملفات الصغيرة (git بيقارن الحجم والوقت — رقم واحد في ملف بنفس الحجم
#     وبنفس الوقت بيعدّي كأنه مش متغيّر، وده اللي خلّى index.html يفضل v587)
#   ٦ رفع  ٧ تحقق من الموقع الحي
set -euo pipefail
cd "$(dirname "$0")/.."
MAIN=$(pwd)
GHW=/workspace/ghw

echo "== ١) بناء الحزمة"
node tools/build-bundle.mjs
# الاسم المتغيّر إجباري: index.html بيطلب app.bundle.<hash>.js، ولو مااتعملش
# الصفحة تفضل بتطلب الاسم القديم — يعني نسخة بأرقام جديدة وكود قديم (حصل في v1076).
node tools/hash-bundle.mjs

echo "== ٢) التستات"
for f in tests/*.mjs; do
  if ! node "$f" >/tmp/deploy-test.log 2>&1; then
    echo "✗ تست فشل: $f"; tail -20 /tmp/deploy-test.log; exit 1
  fi
done
echo "   كل التستات نجحت"

echo "== ٣) نسخ إلى gh-pages بالبصمة (مش بالحجم والوقت)"
rsync -ac --exclude '.git' --exclude 'node_modules' --exclude 'apk' --exclude 'videos' --exclude 'tools' ./ "$GHW/"

echo "== ٤) مسح كامل: مفيش ملف مختلف"
if diff -r --exclude='.git' --exclude='apk' --exclude='videos' --exclude='tools' --exclude='node_modules' "$MAIN" "$GHW" >/tmp/deploy-diff.log 2>&1; then
  echo "   الملفات مطابقة"
else
  echo "✗ في ملفات مختلفة بين الريبو والنشر:"; head -20 /tmp/deploy-diff.log; exit 1
fi

cd "$GHW"
echo "== ٥) لمس الملفات الصغيرة"
touch index.html version.json sw.js app.bundle.js
git update-index --really-refresh -q || true
git add -A
V=$(node -p "require('./version.json').version")
if git diff --cached --quiet; then
  echo "✗ مفيش أي تغيير مرحّل — النشر هيفضل على النسخة القديمة"; exit 1
fi

echo "== ٦) رفع gh-pages"
git -c credential.helper='!/tmp/gitcred.sh' commit -q -m "v$V"
git -c credential.helper='!/tmp/gitcred.sh' push -q origin gh-pages
git log --oneline -1

echo "== ٧) تحقق من الموقع الحي"
node "$MAIN/tools/deploy-verify.mjs" --wait 900
