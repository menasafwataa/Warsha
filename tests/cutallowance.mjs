// اختبارات سماحية القص: الوحدة (مم مش سم) والترحيل من القيمة القديمة.
// بتتشغل بـ: node tests/cutallowance.mjs
import { DEFAULT_SETTINGS, migrateCutAllowance } from '../settings.js';
import { cutLengthMm, trimAllowanceMm, cutList } from '../miter.js';
import { profileBar } from '../profiles.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const eq = (a, b, n) => ok(Math.abs(Number(a) - Number(b)) < 0.001, n, `متوقع ${b}، طلع ${a}`);
const S = (extra = {}) => ({ ...JSON.parse(JSON.stringify(DEFAULT_SETTINGS)), ...extra });

// ===== ١. الافتراضي مليمتر وصفر — مفيش ٥ سم في الإعدادات =====
{
  const s = S();
  ok(s.cut.trimPerSideCm === undefined, 'مفيش سماحية بالسنتيمتر في الإعدادات');
  eq(s.cut.trimPerSideMm, 0, 'السماحية الافتراضية ٠ مم');
  eq(trimAllowanceMm(s), 0, 'سماحية القص لكل طرف = ٠ مم');
}

// ===== ٢. طول القص = الصافي + بدل الزاويه بس (مفيش زيادة مخترعة) =====
{
  const s = S();
  eq(cutLengthMm(s, 2000, 100, 90), 2000, 'قص مستقيم ٩٠° = الصافي بالظبط');
  eq(cutLengthMm(s, 2000, 100, 45), 2100, 'زاويه ٤٥° = الصافي + نص عرض القطاع من كل طرف');
}

// ===== ٣. الورشة تكتب سماحية مليمتر =====
{
  const s = S();
  s.cut = { trimPerSideMm: 2 };
  eq(trimAllowanceMm(s), 2, 'سماحية ٢ مم تتقرا مليمتر');
  eq(cutLengthMm(s, 2000, 100, 90), 2004, '٢ مم لكل طرف = ٢٠٠٤ مم');
}

// ===== ٤. الترحيل: ٥ سم (الافتراضي القديم الغلط) بتتشال وتبقى ٠ =====
{
  const s = S();
  s.cut = { trimPerSideCm: 5 };
  ok(migrateCutAllowance(s) === true, 'الترحيل بيشتغل على القيمة القديمة');
  ok(s.cut.trimPerSideCm === undefined, 'القيمة القديمة بالسنتيمتر اتشالت');
  eq(s.cut.trimPerSideMm, 0, 'الافتراضي القديم ٥ سم اتحوّل لـ ٠ مم');
  ok(s.cut.migrated && s.cut.migrated.droppedDefault === true, 'الترحيل مسجّل ومعلّم إنه أسقط الافتراضي');
  eq(cutLengthMm(s, 2000, 100, 90), 2000, 'بعد الترحيل القطعة بطولها الصافي');
}

// ===== ٥. رقم الورشة بنفسها بيتحوّل من سم لمم وبيفضل =====
{
  const s = S();
  s.cut = { trimPerSideCm: 0.2 };
  migrateCutAllowance(s);
  eq(s.cut.trimPerSideMm, 2, '٢ مم (٠٫٢ سم) اتحوّلت صح');
  ok(s.cut.migrated.droppedDefault === false, 'رقم الورشة مش افتراضي، فمعلّم كده');
}

// ===== ٦. إعدادات من غير سماحية خالص =====
{
  const s = { cut: {} };
  ok(migrateCutAllowance(s) === true, 'الترحيل بيضيف السماحية لو مش موجودة');
  eq(s.cut.trimPerSideMm, 0, 'بتبقى ٠ مم');
  ok(migrateCutAllowance(s) === false, 'الترحيل مابيتكررش');
}

// ===== ٧. قايمة قص حقيقية: القطع بطول الصافي + الزاويه، ومفيش ١٠٠ مم زيادة =====
{
  const s = S();
  const cut = cutList([
    { label: 'شباك', role: 'frame', netMm: 2000, count: 1, angleDeg: 90, psId: 'mac_jumbo100' },
    { label: 'شباك', role: 'frame', netMm: 1200, count: 1, angleDeg: 90, psId: 'mac_jumbo100' }
  ], s);
  const row = cut.rows[0];
  eq(row.netMm, 2000, 'الطول الصافي زي ما هو');
  eq(row.cutMm, 2000, 'طول القص = الصافي (مفيش سماحية)');
  eq(row.trimMm, 0, 'السماحية في القايمة ٠');
  eq(cut.allowanceM, 0, 'إجمالي البدلات ٠ في القص المستقيم');
}

// ===== ٨. طول العود وسماكة المنشار وقص الأطراف أرقام مبدئية عادية =====
{
  const s = S();
  const bar = profileBar(s, s.profileSystems.mac_jumbo100);
  eq(bar.lengthMm, 6000, 'طول العود ٦ متر');
  eq(bar.kerfMm, 4, 'سماكة المنشار ٤ مم');
  eq(bar.endTrimMm, 10, 'قص الأطراف ١٠ مم');
  ok(bar.kerfUnset === false, 'المنشار مسجّل');
}

console.log(`${pass} نجح${fails.length ? `\n✗ ${fails.length} فشل\n  - ` + fails.join('\n  - ') : ''}`);
if (fails.length) process.exit(1);
