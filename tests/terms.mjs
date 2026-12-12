// مصطلح واحد للبرنامج كله: «درفة / درف». «ضلفة» ممنوعة في نص الشاشات،
// و«درج» معناها الدرج بتاع المطبخ مش الدرفة.
import { readFileSync } from 'node:fs';
import { hasKey, t } from '../i18n.js';
import { divisionRows, divisionLeaves } from '../divisions.js';
import { roleAr } from '../stock.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const src = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

for (const f of ['app.js', 'i18n.js', 'units.js', 'equations.js', 'divisions.js']) {
  const s = src(f);
  const hits = s.split('\n').map((l, i) => ({ l, i: i + 1 }))
    .filter((x) => /ضلف/.test(x.l) && !/^\s*(\/\/|\*)/.test(x.l));
  ok(hits.length === 0, `${f}: مفيش «ضلف» في نص الشاشة`, hits.slice(0, 3).map((h) => `سطر ${h.i}: ${h.l.trim().slice(0, 50)}`).join(' · '));
}

// شاشة التقسيمات بتستخدم «درف» مش أي كلمة تانية
ok(t('div.leaves').includes('درف'), 'عمود التقسيمات اسمه «درف»', t('div.leaves'));
ok(t('div.leavesTotal', { n: 3 }).includes('الدرف'), 'عدّاد التقسيمات «الدرف الكلي»', t('div.leavesTotal', { n: 3 }));
ok(!t('div.leavesTotal', { n: 3 }).includes('درج'), 'مفيش «درج» بمعنى الدرفة');
ok(t('div.p.fixedHasLeaves').includes('درف'), 'رسالة الخطأ بالمصطلح الصح', t('div.p.fixedHasLeaves'));

// اسم الجزء بالعربي في كل مكان (شاشة، إكسل، ورق): ممنوع طباعة المفتاح الإنجليزي
const app = src('app.js');
const rawRole = app.split('\n').map((l, i) => ({ l, i: i + 1 }))
  .filter((x) => /esc\((l|b|o|r|d|g|row)\.role\)/.test(x.l));
ok(rawRole.length === 0, 'app.js: مفيش طباعة لمفتاح الجزء الإنجليزي', rawRole.slice(0, 3).map((h) => `سطر ${h.i}: ${h.l.trim().slice(0, 60)}`).join(' · '));
const exp = src('export.js');
ok(/roleAr\(d\.role\)/.test(exp) && /roleAr\(b\.role\)/.test(exp), 'export.js: الجزء بالعربي في الإكسل');
ok(roleAr('frame') !== 'frame' && roleAr('sash') === 'درفة', 'دالة اسم الجزء', `${roleAr('frame')} / ${roleAr('sash')}`);

// التقسيم بيرجّع درف مش ضلف
const u = { id: 'u', heightCm: 120, leaves: 2, div: [{ share: 50, leaves: 1, fixed: false }, { share: 50, leaves: 1, fixed: false }] };
ok(divisionLeaves(u) === 2, 'الدرف الكلي من الصفوف', String(divisionLeaves(u)));
ok(divisionRows(u).length === 2, 'صفين', String(divisionRows(u).length));

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (مصطلح الدرفة)`);
