// «المساعد» بانل بيفتح فوق الشاشة، مش تنقّل: زراره مابيغيّرش المسار،
// فمايصحش يطلّع شيت «فيه كلام لسه ما اتحفظش» ولا يضيّع اللي المستخدم كتبه.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(/\$\('#globalAsst'\)\.onclick = openGlobalAssistant;/.test(app), 'زرار المساعد مش مربوط بفتح البانل');
const i = app.indexOf('function openGlobalAssistant()');
assert.ok(i > 0, 'مفيش دالة فتح البانل');
const body = app.slice(i, app.indexOf('\n}', i));
// الفتح نفسه (لحد ما البانل يتضاف للصفحة) ممنوع يغيّر المسار — أي تغيير بعده
// بيبقى من دوسة المستخدم جوه البانل (رابط أو تأكيد فاتورة).
const openPart = body.slice(0, body.indexOf('document.body.append(dialog)'));
assert.ok(openPart.length > 100, 'مش لاقي لحظة فتح البانل');
assert.ok(!/location\.hash\s*=/.test(openPart), 'فتح البانل بيغيّر المسار — ده اللي بيطلّع شيت الحفظ');
assert.ok(/dialog\.id = 'askWorkshop'/.test(body), 'البانل مش dialog مستقل');
assert.ok(/document\.body\.append\(dialog\)/.test(body), 'البانل مش بيتفتح فوق الشاشة');
console.log('✓ 4 اختبار ناجح (المساعد مابيغيّرش المسار)');
