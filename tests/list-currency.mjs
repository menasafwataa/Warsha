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

ok('صفحة العميل وكشف الحساب واللوحة بيعرضوا بعملة المستندات', () => {
  assert.ok(/const curBlocks = curCodes\.map\(\(code\) => \{/.test(src), 'كارت حساب العميل لسه بيجمع عملات');
  // كشف الحساب بقى صف لكل عملة (مفيش جمع بين عملتين)، فالمتحان بيتأكد إن التقسيم موجود
  assert.ok(/const blocks = statementCurrencies\(/.test(src), 'كشف الحساب لسه بيجمع عملات');
  // v701: قرار مينا — اللوحة بتعرض الرقم من غير رمز عملة، والوحدة مرة واحدة في العنوان.
  // v772: الأرقام المشتركة بين اللوحة و«فرص البيع» اتنقلت لدالة على مستوى الملف
  // (كانت جوّه viewDashboard، فمسار الفرص كان بيرمي dashMoney is not defined)
  assert.ok(/function dashMoneyIn\(cur, n\) \{\s*return cur === 'mixed' \? t\('money\.mixed', \{ amt: egp\(n\) \}\) : dashNumber\(n\);/.test(src), 'دالة الأرقام المشتركة مش من غير رمز');
  assert.ok(/const dashMoney = \(n\) => dashMoneyIn\(dashCur, n\);/.test(src), 'لوحة القيادة مش بتستخدم الأرقام المشتركة');
  assert.ok(/const dashMoney = \(n\) => dashMoneyIn\(pipeCur, n\);/.test(src), 'مسار الفرص مش معرّف dashMoney بتاعه');
  assert.ok(/money\.mixed/.test(src), 'المجموع المختلط مش متعلّم');
});

ok('المرتجع في الكشف بيتعرض بعملة المستند', () => {
  assert.ok(/const money = \(code\) => \(n\) => egpIn\(\{ currency: code \}, n\)/.test(src), 'سطور الكشف لسه بعملة الورشة');
});

console.log(`\n✓ ${pass} اختبار ناجح (العملة في القوايم)`);
