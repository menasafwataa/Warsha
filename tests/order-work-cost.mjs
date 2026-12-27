// «تكلفة المواد» على شاشة الأمر كانت بتعرض تكلفة الشغل كلها (خامات + هالك + مصنعية + أجور).
// نفس الأمر كان بيقول 12,972.76 على شاشة الأمر و9,655.43 على شاشة المواد — رقمين لاسم واحد.
// دلوقتي الاسم «تكلفة الشغل» وتحته سطوره: مواد + هالك + مصنعية (+ إضافات)، ومجموعهم هو الرقم.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');

assert.ok(!/return `<div class="sum" style="margin-top:2px"><span>تكلفة المواد<\/span>/.test(app), 'شاشة الأمر لسه بتسمي تكلفة الشغل «تكلفة المواد»');
assert.ok(/t\('ord\.workCost'\)/.test(app), 'مفيش اسم «تكلفة الشغل»');
const i = app.indexOf("t('ord.workCostMaterials'");
const body = app.slice(Math.max(0, i - 900), i + 400);
for (const part of ['cost.aluminium', 'cost.sheets', 'cost.glass', 'cost.accessories', 'cost.waste', 'cost.total', 'cost.extras']) {
  assert.ok(body.includes(part), 'السطور مش بتجمع ' + part);
}
for (const k of ['ord.workCost', 'ord.workCostMaterials', 'ord.workCostWaste', 'ord.workCostLabour']) {
  assert.ok(new RegExp(`'${k}':`).test(i18n), 'مفتاح ناقص: ' + k);
}
assert.ok(/const labour = r2c\(r2c\(cost\.total\) - materials - waste - extras\);/.test(app), 'المصنعية مش الباقي — السطور مش هتجمع الإجمالي بالقرش');
console.log('✓ 11 اختبار ناجح (اسم تكلفة الشغل وسطورها)');
