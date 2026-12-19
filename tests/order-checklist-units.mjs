// «مفيش وحدة» كانت بتقفل طباعة أمر عنده رسمة أو بنود مسعّرة بس مفيش units.
import assert from 'node:assert';
import { orderChecklist } from '../model.js';

const withLines = orderChecklist({ customerId: 'c1', lines: [{ name: 'شباك', total: 900 }], units: [] }, {});
assert.ok(!withLines.some((i) => i.key === 'units'), 'أمر ببنود مسعّرة اتقال عليه «مفيش وحدة»');

const design = orderChecklist({ customerId: 'c1', isDesignQuote: true, units: [] }, {});
assert.ok(!design.some((i) => i.key === 'units'), 'عرض تصميم اتقال عليه «مفيش وحدة»');

const empty = orderChecklist({ customerId: 'c1', units: [] }, {});
assert.ok(empty.some((i) => i.key === 'units'), 'أمر فاضي فعلاً لازم يقول «مفيش وحدة»');

const real = orderChecklist({ customerId: 'c1', units: [{ id: 'u1', system: 'sliding', widthCm: 200, heightCm: 120, profileSystem: 'p1' }] }, {});
assert.ok(!real.some((i) => i.key === 'units'), 'أمر بوحدة سليمة اتقال عليه «مفيش وحدة»');
assert.ok(!real.some((i) => i.key === 'customer'), 'عميل موجود واتقال ناقص');
console.log('✓ اختبارات قايمة الناقص ناجحة');
