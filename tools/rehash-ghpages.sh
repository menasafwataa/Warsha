#!/bin/sh
# rsync -a بيحفظ mtime + حجم الملف، وجيت بيثق في الاتنين ويسيب الملف القديم في الـindex
# حتى لو المحتوى اتغير (نفس عدد البايتات = نفس البصمة عنده). السكربت ده بيعيد حساب البصمة
# الحقيقية لكل ملف كود/أصل ويثبّتها في الـindex قبل الكوميت. بيشتغل على دفعات (git واحد لكل خطوة)
# عشان مايبقاش بطيء على ريبو كبير.
set -e
tmp=$(mktemp -d)
git ls-files | grep -E '\.(js|mjs|html|json|css|txt|svg|webmanifest|png|ico|jpe?g|webp|xml|md|woff2)$' > "$tmp/files" || true
[ -s "$tmp/files" ] || { echo "rehash: مفيش ملفات"; exit 0; }
git hash-object -w --stdin-paths < "$tmp/files" > "$tmp/new"
paste "$tmp/files" "$tmp/new" > "$tmp/pairs"
git ls-files -s | sed 's/^[0-9]\{6\} \([0-9a-f]\{40\}\) [0-9]\t/\1\t/' > "$tmp/idx"
awk -F'\t' 'NR==FNR{idx[$2]=$1; next} {if (idx[$1] != "" && idx[$1] != $2) {print "100644 " $2 "\t" $1; n++}} END{print "rehash: " n+0 " ملف اتحدّث في الـindex >&2}' "$tmp/idx" "$tmp/pairs" > "$tmp/updates" 2>"$tmp/count"
git update-index --index-info < "$tmp/updates"
cat "$tmp/count"
rm -rf "$tmp"
