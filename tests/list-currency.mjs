// العملة في القوايم: المستند بيتعرض بعملته هو، مش بعملة الورشة الحالية.
// العيب اللي اتصلح: قايمة الأوامر كانت بتمرّر صف الملخص (من غير currency) لـegpIn،
// فبعد تحويل الورشة لـUSD كانت أوامر بالجنيه تطلع «$».
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { egpIn, setMoneyCurrency } from '../model.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

ok('قايمة الأوامر بتقرا عملة الأمر نفسه', () => {
  assert.ok(/egpIn\(o \|\| r, r\.total\)/.test(src), 'القايمة لسه بتمرّر صف الملخص من غير عملة');
  assert.ok(!/egpIn\(r, r\.total\)/.test(src), 'فيه موضع لسه بيمرّر الصف من غير عملة');
});

ok('مستند بالجنيه بيفضل «ج» بعد ما الورشة تتحوّل لـUSD', () => {
  setMoneyCurrency({ code: 'USD', ar: '$', en: 'USD' });
  const egpDoc = egpIn({ currency: 'EGP' }, 14300);
  assert.ok(egpDoc.includes('ج'), `متوقع «ج» وطلع ${egpDoc}`);
  assert.ok(!egpDoc.includes('$'), `متوقع مفيش «$» وطلع ${egpDoc}`);
  const usdDoc = egpIn({ currency: 'USD' }, 100);
  assert.ok(usdDoc.includes('$'), `مستند بالدولار لازم يطلع «$» وطلع ${usdDoc}`);
  setMoneyCurrency({ code: 'EGP', ar: 'ج', en: 'EGP' });
});

ok('مستند من غير عملة مسجلة بياخد عملة الورشة', () => {
  setMoneyCurrency({ code: 'EGP', ar: 'ج', en: 'EGP' });
  assert.ok(egpIn({}, 100).includes('ج'));
});

console.log(`\n✓ ${pass} اختبار ناجح (العملة في القوايم)`);
