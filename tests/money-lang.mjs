// الوضع الإنجليزي كان بيعرض «owes 17,034 ج» و«19 ديسمبر 2026» و«All · Late · مقاس».
// الجذر: العملة والتاريخ وأسامي المراحل والدفع كانوا عرب ثابتين، مش بيتبعوا لغة البرنامج.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { egp, arDate, setMoneyLang, setMoneyCurrency, stageLabel, stageNameOf } from '../model.js';
import { methods } from '../payments.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

setMoneyCurrency({ code: 'EGP', ar: 'ج', en: 'EGP' });

ok('العملة بتتبع اللغة: EGP في الإنجليزي و«ج» في العربي', () => {
  setMoneyLang('ar');
  assert.ok(/ج/.test(egp(17034.28)), 'العربي مش بيطلع «ج»');
  setMoneyLang('en');
  assert.ok(/EGP/.test(egp(17034.28)), 'الإنجليزي لسه بيطلع «ج»');
  assert.ok(!/ج/.test(egp(17034.28)), 'الإنجليزي فيه «ج»');
});

ok('التاريخ بيتترجم', () => {
  setMoneyLang('en');
  assert.equal(arDate('2026-12-19'), '19 December 2026');
  setMoneyLang('ar');
  assert.ok(/ديسمبر/.test(arDate('2026-12-19')));
});

ok('أسامي المراحل بتتترجم في شريط الفلاتر', () => {
  setMoneyLang('en');
  assert.equal(stageLabel('installing'), 'Install');
  setMoneyLang('ar');
  assert.equal(stageLabel('installing'), 'تركيب');
});

ok('طرق الدفع بتتترجم', () => {
  setMoneyLang('en');
  assert.deepEqual(methods({}).map((m) => m.name), ['Cash', 'InstaPay', 'Wallet', 'Bank transfer', 'Cheque']);
  setMoneyLang('ar');
  assert.equal(methods({})[0].name, 'نقدي');
});

ok('اللغة بتتظبط عند فتح البرنامج وعند تغييرها', () => {
  assert.ok(/setMoneyLang\(\(state\.settings && state\.settings\.lang\) \|\| 'ar'\)/.test(src), 'اللغة مش بتتظبط عند الفتح');
  assert.ok(/setMoneyLang\(el\.value\)/.test(src), 'تغيير اللغة من الإعدادات مش بيأثر على الأرقام');
});

ok('طرق الدفع المسجلة في الإعدادات بتتترجم لو الاسم ما اتغيّرش', () => {
  setMoneyLang('en');
  const listed = methods({ paymentMethods: [{ key: 'cash', name: 'نقدي' }, { key: 'cheque', name: 'شيك' }] });
  assert.deepEqual(listed.map((m) => m.name), ['Cash', 'Cheque']);
  // اسم الورشة الخاص بيبقى زي ما هو
  const custom = methods({ paymentMethods: [{ key: 'cash', name: 'كاش' }] });
  assert.equal(custom[0].name, 'كاش');
});

ok('اسم المرحلة في سطر الأمر بيتترجم كمان', () => {
  setMoneyLang('en');
  assert.equal(stageNameOf('installing'), 'Install');
  setMoneyLang('ar');
  assert.equal(stageNameOf('installing'), 'تركيب');
});

console.log(`\n✓ ${pass} اختبار ناجح (اللغة في الأرقام والتواريخ)`);
