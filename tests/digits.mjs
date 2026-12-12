// الأرقام في الواجهة العربية كلها عربية: المقاسات والأمتار والكميات وأسماء البنود.
// اللي مينا بيكتبه في الخانة بيفضل زي ما كتبه، لكن العرض والورق والطباعة والواتساب عربي.
import { readFileSync } from 'node:fs';
import { arDigits, arDigitsKeepingPhones, arDatesInText, looksLikePhone, looksLikeCode } from '../model.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const src = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

// ===== ١. التحويل نفسه =====
ok(arDigits('120 × 200') === '١٢٠ × ٢٠٠', 'المقاس', arDigits('120 × 200'));
ok(arDigits('2.4') === '٢.٤', 'الأمتار', arDigits('2.4'));
ok(arDigits('شباك سحّاب 2 درفة') === 'شباك سحّاب ٢ درفة', 'اسم البند', arDigits('شباك سحّاب 2 درفة'));
ok(arDigits('٣,٠٠٠ ج') === '٣,٠٠٠ ج', 'العربي بيفضل عربي', arDigits('٣,٠٠٠ ج'));
ok(arDigits('') === '' && arDigits(null) === '', 'الفاضي');
ok(arDigits('2026-12-11') === '٢٠٢٦-١٢-١١', 'التاريخ', arDigits('2026-12-11'));

// ===== ١ب. الاستثناءات: التليفون والأكواد والباركود تفضل لاتيني =====
ok(looksLikePhone('01001234567'), 'موبايل مصري = تليفون');
ok(looksLikePhone('+20 100 123 4567'), 'تليفون دولي بمسافات');
ok(looksLikePhone('02 2345 6789'), 'أرضي');
ok(!looksLikePhone('14300'), 'الفلوس مش تليفون');
ok(!looksLikePhone('2026-12-11'), 'التاريخ مش تليفون');
ok(looksLikeCode('PS-5600') && looksLikeCode('MAC100') && looksLikeCode('Jumbo100'), 'أكواد الأصناف');
ok(!looksLikeCode('شباك سحّاب 2 درفة'), 'اسم البند العربي مش كود');
ok(!looksLikeCode('٢٠٠ × ١٢٠'), 'المقاس مش كود');

// النص المختلط: الأرقام عربية والتليفون والكود لاتيني في نفس السطر
ok(arDigitsKeepingPhones('العميل: وليد عادل · 01001234567') === 'العميل: وليد عادل · 01001234567', 'التليفون جوه سطر عربي بيفضل لاتيني', arDigitsKeepingPhones('العميل: وليد عادل · 01001234567'));
ok(arDigitsKeepingPhones('شباك سحّاب 2 درفة · 200 × 120') === 'شباك سحّاب ٢ درفة · ٢٠٠ × ١٢٠', 'باقي السطر بيتحول', arDigitsKeepingPhones('شباك سحّاب 2 درفة · 200 × 120'));
ok(arDigitsKeepingPhones('2026-12-11') === '٢٠٢٦-١٢-١١', 'التاريخ بيتحول (مش تليفون)', arDigitsKeepingPhones('2026-12-11'));
ok(arDigitsKeepingPhones('PS-5600') === 'PS-5600', 'كود الصنف بيفضل', arDigitsKeepingPhones('PS-5600'));
ok(arDigitsKeepingPhones('+20 100 123 4567') === '+20 100 123 4567', 'تليفون دولي بيفضل');
ok(arDigitsKeepingPhones('المدفوع 6250 ج') === 'المدفوع ٦٢٥٠ ج', 'الفلوس بتتحول');

// ===== ١ج. مفيش «مش متسجل» متكرر في الخانات الفاضية =====
ok(!/placeholder="مش متسجل"/.test(src('app.js')), 'الخانات الفاضية من غير «مش متسجل» متكرر');
ok(/closest\('svg'\)/.test(src('app.js')), 'الباركود (SVG) مابيتحولش');
ok(/data-latin/.test(src('app.js')), 'في علامة صريحة لحاجة تفضل لاتيني');

// ===== ١د. شكل التاريخ واحد في كل حاجة: ١٢ يناير ٢٠٢٧ =====
ok(arDatesInText('2027-01-12') === '١٢ يناير ٢٠٢٧', 'التاريخ بالشكل الطويل', arDatesInText('2027-01-12'));
ok(arDatesInText('قسط ٢ — 2027-01-12') === 'قسط ٢ — ١٢ يناير ٢٠٢٧', 'تاريخ جوه سطر', arDatesInText('قسط ٢ — 2027-01-12'));
ok(arDatesInText('2026-12-11 · 2027-03-31').split(' · ').length === 2, 'أكتر من تاريخ في سطر');
ok(arDigitsKeepingPhones(arDatesInText('2027-01-12 · فاتورة 3')) === '١٢ يناير ٢٠٢٧ · فاتورة ٣', 'الترتيب: تاريخ بعدين أرقام', arDigitsKeepingPhones(arDatesInText('2027-01-12 · فاتورة 3')));
ok(arDatesInText('مفيش تاريخ') === 'مفيش تاريخ', 'نص من غير تاريخ زي ما هو');

// ===== ٢. مفيش نص عربي في الشاشات فيه رقم إنجليزي مكتوب بالإيد =====
// (الأرقام اللي جاية من البيانات بتتحول وقت العرض، اللي مكتوب في الكود لازم يبقى عربي أصلاً)
const arRe = /[\u0600-\u06FF]/;
const latinDigit = /[0-9]/;
for (const f of ['app.js']) {
  const text = src(f);
  const hits = [];
  // بنشيل جوه ${...} (مع الأقواس المتداخلة) وبعدين الوسوم — الرقم في href أو ستايل مش «نص عربي»
  const stripExpr = (t) => {
    let out = ''; let depth = 0;
    for (let i = 0; i < t.length; i++) {
      const two = t.slice(i, i + 2);
      if (two === '${') { depth++; i++; continue; }
      if (depth && t[i] === '}') { depth--; continue; }
      if (!depth) out += t[i];
    }
    return out;
  };
  const re = /'([^'\n]*)'|"([^"\n]*)"|`([^`\n]*)`/g;
  let m;
  while ((m = re.exec(text))) {
    const lit = m[1] != null ? m[1] : m[2] != null ? m[2] : m[3];
    // مثال جوه خانة إدخال: بيفضل إنجليزي لأنه اللي بيتكتب، زي أي خانة
    if (/placeholder=\s*["']?\s*$/.test(text.slice(Math.max(0, m.index - 30), m.index))) continue;
    // اسم ملف بيتنزّل (mp4/pdf/xlsx...) مش نص بيتقري
    if (/\.(mp4|png|jpe?g|pdf|xlsx|csv|json|woff2|webp)$/i.test(lit.trim())) continue;
    const plain = stripExpr(lit).replace(/<[^>]*>/g, ' ');
    if (!arRe.test(plain) || !latinDigit.test(plain)) continue;
    const line = text.slice(0, m.index).split('\n').length;
    hits.push(`سطر ${line}: ${lit.trim().slice(0, 60)}`);
  }
  ok(hits.length === 0, `${f}: مفيش رقم إنجليزي جوه نص عربي`, hits.slice(0, 4).join(' · '));
}

// ===== ٣. مكان واحد بيمشي عليه كل شاشة (مش كل شاشة لوحدها) =====
const app = src('app.js');
ok(/function localizeDigits\(root\)/.test(app), 'دالة تحويل الأرقام موجودة');
ok(/watchDigits\(\)/.test(app) && /new MutationObserver/.test(app), 'مراقب بيغطي أي شاشة أو شيت جديد');
ok(/localizeDigits\(document\.body\)/.test(app), 'بيتظبط على الصفحة أول ما تفتح');
ok(/NO_LOCALIZE[\s\S]{0,80}INPUT/.test(app), 'الخانات اللي بيكتب فيها المستخدم مش بتتحول');
ok(/arDigitsKeepingPhones\(arDatesInText\(text\)\)/.test(app), 'الورق المطبوع بيعدي على نفس القاعدة');
// أي شاشة بتحط HTML في #view بتتحول فورًا — مفيش كارت جديد ينسى الدالة
ok(/function installViewLocalizer/.test(app), 'مفتاح التحويل على #view موجود');
ok(/installViewLocalizer\(view\(\)\)/.test(app), 'المفتاح مركّب على #view قبل أول رسم');
ok(/set\(v\) \{ desc\.set\.call\(el, v\); localizeDigits\(el\); \}/.test(app), 'التحويل بيحصل مع كل كتابة HTML');
ok(/catch \(e\) \{ void e; \}/.test(app.slice(app.indexOf('function localizeDigits'), app.indexOf('function localizeDigits') + 900)), 'عنصر باظ مايوقفش تحويل الباقي');
// كارت المستودعات بيطبع الأرقام من الدالة
ok(/arDigits\(t\('wh\.count'/.test(app), 'كارت المستودعات بيعدي على arDigits');
ok(/node\.nodeValue = arDigitsKeepingPhones\(arDatesInText\(text\)\)/.test(app), 'الشاشة بتحوّل التاريخ والأرقام مع بعض');

// ===== ٤. الطباعة الحرارية والصور والواتساب على نفس القاعدة =====
for (const f of ['thermal.js', 'share.js', 'video.js']) {
  const s = src(f);
  ok(/digitsOn\(/.test(s) && /arDigitsKeepingPhones\(arDatesInText\(text\)\)/.test(s), `${f}: النص المرسوم بأرقام عربية وتاريخ موحّد`);
  ok(!/getContext\('2d'\)/.test(s.replace(/digitsOn\(/g, '')) || /digitsOn\([a-z]+\.getContext\('2d'\)\)/.test(s), `${f}: كل كانفس مغطّى`);
}
const st = src('statement.js');
ok(/return arDigits\(arDatesInText\(lines\.join/.test(st), 'نص كشف الحساب للواتساب بأرقام عربية وتاريخ موحّد');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (أرقام عربية في الواجهة)`);
