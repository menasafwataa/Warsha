// «سيب من غير حفظ» بيمسح المسودة، ونص الضريبة بيوصف العميل من بياناته.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const share = readFileSync(new URL('../share.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

ok('«سيب من غير حفظ» بيمسح مسودة الأمر', () => {
  const m = app.match(/discard:async\(\)=>\{[\s\S]{0,400}?\}\}\)/);
  assert.ok(m, 'مفيش discard للأمر');
  assert.ok(/db\.del\('settings', orderDraftKey\)/.test(m[0]), 'المسودة لسه بتفضل');
  assert.ok(/stopEditorAutoSave\(\)/.test(m[0]), 'الحفظ التلقائي لسه بيرجّعها');
});

ok('نص حالة العميل الضريبية من السجل', () => {
  assert.ok(/function customerTaxLine\(inv\)/.test(app), 'مفيش دالة لنص العميل');
  assert.ok(/state\.customers \|\| \[\]\)\.find\(\(c\) => c\.id === inv\.customerId\)/.test(app), 'النص مش بيقرا العميل');
  assert.ok(/inv\.customerRegisteredNoNumber/.test(app) && /inv\.customerNotRegistered/.test(app), 'حالات العميل ناقصة');
});

ok('الفاتورة بتخزن حالة العميل الضريبية', () => {
  assert.ok(/inv\.taxCustomerRegistered = isTaxRegistered/.test(readFileSync(new URL('../invoice.js', import.meta.url), 'utf8')), 'الحالة مش متخزنة');
});

ok('البنود الإضافية بتطلع «—» في خانة المقاس', () => {
  assert.ok(!/fillText\(e\.qty > 1 \? `\$\{e\.qty\} \$\{e\.unit \|\| ''\}` : 'مصاريف'/.test(share), 'لسه بتطبع «مصاريف»');
});

ok('مفاتيح النص في العربي والإنجليزي', () => {
  for (const k of ['inv.customerNotRegistered', 'inv.customerRegisteredNoNumber', 'inv.customerRegisteredWithNo']) {
    assert.equal(i18n.split(`'${k}'`).length - 1, 2, `${k} مش في اللغتين`);
  }
});

console.log(`\n✓ ${pass} اختبار ناجح (المسودة ونص الضريبة)`);
