// قاموس النصوص: كل نص في الشاشات لازم يقرأ من القاموس، ومفيش مفتاح مستخدم ومش موجود.
// الاختبار ده كمان «سقف» (ratchet): أي شاشة ممنوع يزيد فيها عدد النصوص المكتوبة بالإيد
// عن الرقم المسجل في tests/dict-budget.json، والرقم بينزل كل ما نرحّل شاشة.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { t, hasKey } from '../i18n.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const AR = /[\u0600-\u06FF]/;
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18nSrc = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');

// ١) كل t('...') مستخدم في الكود موجود في القاموس العربي
{
  const used = new Set();
  for (const m of app.matchAll(/\bt\('([^']+)'/g)) {
    const k = m[1];
    // مفاتيح بتتبني بالجمع (t('x.' + y)) مش مفاتيح كاملة — مش بنفحصها
    if (k.endsWith('.') || k.includes('${')) continue;
    used.add(k);
  }
  const missing = [...used].filter((k) => !hasKey(k, 'ar'));
  ok(missing.length === 0, 'مفاتيح مستخدمة ومش موجودة في القاموس', missing.slice(0, 6).join(', '));
  ok(used.size > 100, 'عدد المفاتيح المستخدمة في الكود', String(used.size));
  console.log(`   مفاتيح مستخدمة من القاموس: ${used.size}`);
}

// ٢) مفيش مفتاح متكرر في نفس القاموس
{
  const dup = [];
  for (const lang of ['ar', 'en']) {
    const start = i18nSrc.indexOf(lang + ': {');
    if (start < 0) continue;
    const seg = i18nSrc.slice(start, i18nSrc.indexOf('\n  }', start));
    const seen = new Set();
    for (const m of seg.matchAll(/^\s{4}'([^']+)':/gm)) {
      if (seen.has(m[1])) dup.push(lang + ':' + m[1]);
      seen.add(m[1]);
    }
  }
  ok(dup.length === 0, 'مفاتيح مكررة', dup.slice(0, 5).join(', '));
}

// ٣) السقف: عدد النصوص العربية المكتوبة بالإيد جوه كل شاشة
{
  const budgetPath = new URL('./dict-budget.json', import.meta.url);
  const budget = existsSync(budgetPath) ? JSON.parse(readFileSync(budgetPath, 'utf8')) : {};
  const counts = {};
  const names = [...app.matchAll(/^function (view[A-Za-z]+)\(/gm)].map((m) => m[1]);
  for (const name of names) {
    const i = app.indexOf('function ' + name + '(');
    const j = app.indexOf('\nfunction ', i + 10);
    const body = app.slice(i, j < 0 ? app.length : j);
    // نصوص مقتبسة عربية + نص خام جوه template (من غير ${})
    // نشيل التعليقات والجمل الجوه ${...} وبعدها نعدّ كل مقطع عربي على حدة
    const flat = body
      .replace(/\/\/[^\n]*/g, '')
      .replace(/\$\{[^}]*\}/g, ' ')
      .replace(/<[^>]*>/g, ' ');
    const runs = flat.match(/[\u0600-\u06FF][^\n<>{}|]*/g) || [];
    counts[name] = runs.length;
  }
  const over = Object.entries(counts).filter(([k, v]) => budget[k] != null && v > budget[k]);
  ok(over.length === 0, 'شاشة زاد فيها النص المكتوب بالإيد', over.map(([k, v]) => `${k} ${v}>${budget[k]}`).join(', '));
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const budgetTotal = Object.values(budget).reduce((a, b) => a + b, 0);
  ok(total <= budgetTotal, 'إجمالي النصوص المكتوبة بالإيد', `${total} > ${budgetTotal}`);
  if (process.env.DICT_WRITE_BUDGET) writeFileSync(budgetPath, JSON.stringify(counts, null, 2) + '\n');
  console.log(`   النصوص المكتوبة بالإيد في الشاشات: ${total} (السقف ${budgetTotal})`);
}

// ٤) ممنوع متغير محلي اسمه t جوه أي شاشة — بيلغي دالة القاموس وبيخلّي النص يطلع غلط
{
  const bad = [];
  for (const m of app.matchAll(/^function (view[A-Za-z]+)\(/gm)) {
    const i = m.index;
    const j = app.indexOf('\nfunction ', i + 10);
    const body = app.slice(i, j < 0 ? app.length : j);
    if (/(^|[^\w.])const t =|(^|[^\w.])let t =|(^|[^\w.])var t =/.test(body)) bad.push(m[1]);
  }
  ok(bad.length === 0, 'متغير محلي اسمه t بيلغي القاموس', bad.join(', '));
}

// ٥) أي دالة معاملها اسمه t وبتستدعي القاموس جواها: المعامل بيلغي الدالة
//    (حصلت في qkGroupTotals: كل حساب مطبخ كان بيرمي «t is not a function»)
{
  const bad = [];
  for (const m of app.matchAll(/(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*\(([^)]*)\)\s*=>/g)) {
    const params = m[2].split(',').map((x) => x.trim().split('=')[0].trim());
    if (!params.includes('t')) continue;
    const start = m.index + m[0].length;
    const body = app.slice(start, start + 900);
    if (/\bt\s*\(\s*'/.test(body)) bad.push(m[1]);
  }
  for (const m of app.matchAll(/function\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)\s*\{/g)) {
    const params = m[2].split(',').map((x) => x.trim().split('=')[0].trim());
    if (!params.includes('t')) continue;
    const start = m.index + m[0].length;
    const body = app.slice(start, start + 900);
    if (/\bt\s*\(\s*'/.test(body)) bad.push(m[1]);
  }
  ok(bad.length === 0, 'دالة معاملها t وبتستدعي القاموس', [...new Set(bad)].join(', '));
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (قاموس)`);
