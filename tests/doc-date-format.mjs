// تاريخ المستند بيتكتب بلغة المستند، ومش ISO خام
import assert from 'node:assert/strict';
import { printDocument, docDate } from '../branding.js';

assert.equal(docDate('2026-12-19', 'en'), '19 December 2026', 'إنجليزي: يوم شهر سنة');
assert.equal(docDate('2026-12-19', 'ar'), '19 ديسمبر 2026', 'عربي بنفس صيغة الشاشات (v962)');
assert.equal(docDate('كلام', 'en'), 'كلام', 'أي حاجة مش تاريخ بتفضل زي ما هي');
assert.equal(docDate('', 'en'), '', 'الفاضي بيفضل فاضي');

const en = printDocument({ kind: 'quote', settings: {}, title: 'Quote', lang: 'en', meta: [{ label: 'Date', value: '2026-12-19' }] });
assert.ok(en.html.includes('19 December 2026'), 'الورقة الإنجليزية فيها التاريخ مقروء');
assert.ok(!en.html.includes('2026-12-19'), 'مفيش ISO خام في الورقة');
const ar = printDocument({ kind: 'quote', settings: {}, title: 'عرض', lang: 'ar', meta: [{ label: 'التاريخ', value: '2026-12-19' }] });
assert.ok(ar.html.includes('19 ديسمبر 2026'), 'الورقة العربية بنفس صيغة الشاشة');
console.log('\n✓ 7 اختبار ناجح (تاريخ المستند)\n');
