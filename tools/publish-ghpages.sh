#!/bin/sh
# نشر gh-pages من غير ما تنسى ملف.
# الدرس (٢٤ ديسمبر): البناء بيعمل chunk-<hash>.js جديد كل مرة، ولما كنا بنضيف
# أسماء ملفات بالإيد، الـchunk الجديد ماكانش بيتضاف — والحزمة على اللايف تطلب
# ملف 404 والبرنامج ما يفتحش. هنا بنضيف كل ملفات الكود والنسخة، وبس.
set -e
cd "$(dirname "$0")/.."
# الـchunks القديمة تتشال **قبل** النسخ، وإلا هتمسح اللي اتنسخ للتو
rm -f /workspace/ghw/chunk-*.js
rsync -ac --exclude .git --exclude node_modules --exclude apk --exclude videos \
  --exclude tools --exclude tests ./ /workspace/ghw/
cd /workspace/ghw
rm -f .git/index.lock
sh /workspace/Warsha/tools/rehash-ghpages.sh >/dev/null 2>&1 || true
# بوابة قبل الكوميت: مفيش ملف كود بأصفار، وكل استيراد موجود
node /workspace/Warsha/tools/verify-release.mjs /workspace/ghw
git add -A -- '*.js' '*.json' '*.html' '*.webmanifest' '*.png'
git -c gc.auto=0 -c credential.helper='!/tmp/gitcred.sh' commit -q -m "v$(node -e "console.log(require('/workspace/Warsha/version.json').version)")"
git -c gc.auto=0 -c credential.helper='!/tmp/gitcred.sh' push -q origin gh-pages
# بوابة بعد الرفع: اللي GitHub Pages بيقدّمه فعلًا مطابق للمحلي ومفيهوش أصفار
node /workspace/Warsha/tools/verify-live.mjs "$(node -e "console.log(require('/workspace/Warsha/version.json').version)")" || echo "⚠ اللايف لسه بيتحدّث — راجع بعد دقيقتين"
git show HEAD:version.json
