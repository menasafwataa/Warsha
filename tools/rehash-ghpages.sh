#!/bin/sh
# المشكلة: rsync -a بيحفظ mtime + حجم الملف، وجيت بيثق في الاتنين ويسيب الملف القديم في
# الـindex حتى لو المحتوى اتغير (نفس عدد البايتات = نفس البصمة عنده). حصلت مرتين: v630 في
# index.html/sw.js/version.json، وv632 في الأربع ملفات chunk-*.js.
# الحل: بعد rsync بنلمس كل ملفات الكود — اللمسة بتغيّر mtime فجيت يبقى مجبر يقرا المحتوى
# من جديد على أول git add. بسيط ومضمون أكتر من إعادة حساب البصمات يدوي.
set -e
n=$(find . -path ./.git -prune -o -type f \( -name '*.js' -o -name '*.mjs' -o -name '*.html' -o -name '*.css' -o -name '*.json' -o -name '*.webmanifest' -o -name '*.svg' -o -name '*.png' \) -print | wc -l)
find . -path ./.git -prune -o -type f \( -name '*.js' -o -name '*.mjs' -o -name '*.html' -o -name '*.css' -o -name '*.json' -o -name '*.webmanifest' -o -name '*.svg' -o -name '*.png' \) -print0 | xargs -0 touch
echo "rehash: لمست $n ملف — اعمل git add -A بعدها"
