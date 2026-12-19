// أمر الشغل الحراري كان بيطبع آخر ٦ حروف من الـid («-vdnqo») بدل رقم الأمر.
import assert from 'node:assert';
import { workOrderRows } from '../thermal.js';

const txt = (o, s = {}) => workOrderRows(o, s).map((r) => r.text || '').join(' | ');

// رقم الأمر هو اللي بيتطبع
assert.ok(/أمر شغل 12 ·/.test(txt({ number: 12, date: '2026-12-19', lines: [] })), 'رقم الأمر مش ظاهر على الحرارة');
// رقم ٠ أو نص: بيتطبع زي ما هو، مش يتشال
assert.ok(/أمر شغل 105 ·/.test(txt({ number: '105', lines: [] })), 'رقم الأمر النصي مش ظاهر');
// من غير رقم: الـid من غير الشرطة، مش «-vdnqo»
const bare = txt({ id: 'o-mxuob1bl-vdnqo', lines: [] });
assert.ok(/أمر شغل vdnqo ·/.test(bare), `البديل غلط: ${bare.slice(0, 40)}`);
assert.ok(!/-\w{5} ·/.test(bare), 'لسه بيطبع الشرطة');
console.log('✓ اختبارات رقم الأمر على الحرارة ناجحة');
