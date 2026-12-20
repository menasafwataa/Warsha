// كم نص عربي في الواجهة لسه بيتعرض عربي في الوضع الإنجليزي؟
// بيقرا السلاسل العربية الحرفية في app.js ويشوف اللي منها مش في القاموس الإنجليزي.
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');

// القاموس الإنجليزي: الكتلة اللي فيها 'en' في i18n.js
const enStart = i18n.indexOf("en: {");
const enBlock = enStart > 0 ? i18n.slice(enStart) : '';
const arRe = /[\u0600-\u06FF][^'"`\n]{2,}/g;
const found = new Set();
let m;
while ((m = arRe.exec(app))) {
  const s = m[0].trim();
  if (s.length < 3) continue;
  if (/^[\u0600-\u06FF\s،؛:·…٠-٩]+$/.test(s)) found.add(s);
}
const untranslated = [...found].filter((s) => !enBlock.includes(s));
console.log(JSON.stringify({ totalArabicLiterals: found.size, notInEnglishDict: untranslated.length, sample: untranslated.slice(0, 12) }, null, 1));
