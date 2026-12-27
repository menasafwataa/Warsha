// مفتاح تطوير موثّق لفتح الشاشات المدفوعة محليًا — بدل تعديل الملفات وكسر الكاش.
// تعديل license.js مش بيفتح البوابة لأن الترخيص بيتحقق من التوقيع (lic.verified).
import assert from 'node:assert/strict';
import { hasPro, devProOn, licenseState } from '../license.js';

const free = {}; // مفيش ترخيص
assert.equal(licenseState(free).pro, false, 'بدون ترخيص = مجاني');
assert.equal(hasPro(free, 'profits'), false, 'البوابة مقفولة بدون مفتاح');

// ?dev=paid
globalThis.location = { search: '?dev=paid', hash: '#/reports' };
assert.equal(devProOn(), true, '?dev=paid بيشتغل');
assert.equal(hasPro(free), true, 'المدفوع مفتوح');
assert.equal(hasPro(free, 'profits'), true, 'وكل بند جواه');

// localStorage
globalThis.location = { search: '', hash: '' };
const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null) };
assert.equal(devProOn(), false, 'مفيش مفتاح');
store.set('workshop-dev-pro', '1');
assert.equal(devProOn(), true, 'مفتاح localStorage بيشتغل');
assert.equal(hasPro(free, 'profits'), true);
store.delete('workshop-dev-pro');
assert.equal(hasPro(free, 'profits'), false, 'بعد القفل ترجع البوابة');

// من غير location ولا localStorage (بيئة نود) ما يكسرش
delete globalThis.location;
delete globalThis.localStorage;
assert.equal(devProOn(), false, 'بيئة من غير متصفح');

console.log('✓ dev-pro-key: ?dev=paid و localStorage يفتحوا المدفوع محليًا، والقفل بيرجّع البوابة');
