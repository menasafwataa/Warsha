// الأرقام في الخانات: لاتينية دايماً (عرض وقيمة). اللي بيتكتب عربي بيتحول لاتيني — مفيش رقم بيضيع.
import { toLatinDigits, toArabicDigits, isNumericText, displayValue, keepsLatin, installArabicInputs } from '../digits.js';
import { readFileSync } from 'node:fs';
import { availableOffline } from './lib/offline.mjs';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

// ١) التحويل في الاتجاهين
{
  ok(toArabicDigits('650') === '٦٥٠', '٦٥٠ عربي', toArabicDigits('650'));
  ok(toArabicDigits('14300.5') === '١٤٣٠٠.٥', 'الفاصلة العشرية تفضل زي ما هي');
  ok(toLatinDigits('٦٥٠') === '650', 'رجوع لاتيني');
  ok(toLatinDigits('١٤٣٠٠٫٥').startsWith('14300'), 'الفاصلة العربية بترجع');
  ok(toLatinDigits('۱۲۳') === '123', 'أرقام فارسية بترجع لاتيني');
  ok(toLatinDigits('') === '' && toArabicDigits(null) === '', 'الفاضي بيفضل فاضي');
  ok(toLatinDigits('علي ٦٥٠') === 'علي 650', 'نص فيه عربي بيتحول أرقامه بس');
}

// ٢) إيه اللي بيتعرض عربي وإيه اللي بيفضل لاتيني
{
  ok(isNumericText('650') && isNumericText('١٢٣٠٠') && isNumericText('12.5') && isNumericText('-3'), 'أرقام ومبالغ');
  ok(displayValue('2026-12-12', {}) === '2026-12-12', 'تاريخ مكتوب في خانة نص بيفضل لاتيني');
  ok(!isNumericText('A-12'), 'كود مخلوط لاتيني');
  ok(!isNumericText('01001234567') === false, 'التليفون أرقام بس (بيتمنع بنوع الخانة مش بالنص)');
  ok(!isNumericText(''), 'الفاضي مش رقم');
  ok(!isNumericText('مش متسجل'), 'النص مش رقم');

  ok(displayValue('650', { focused: false }) === '650', 'وهي مش متحددة لاتيني');
  ok(displayValue('650', { focused: true }) === '650', 'وقت الكتابة لاتيني');
  ok(displayValue('٦٥٠', { focused: true }) === '650', 'وقت الكتابة حتى لو القيمة عربي');
  ok(displayValue('01001234567', { keepLatin: true }) === '01001234567', 'التليفون لاتيني');
  ok(displayValue('A-12', {}) === 'A-12', 'الكود المخلوط لاتيني');
  ok(displayValue('', {}) === '', 'الفاضي بيفضل فاضي');
  ok(displayValue('14300.50', {}) === '14300.50', 'المبلغ لاتيني وبكسر عشري');
  ok(displayValue('٤٢٠٠', {}) === '4200', 'اللي بيتكتب عربي بيتعرض لاتيني');
}

// ٣) التركيب على خانة حقيقية (شبيهة بالـ DOM، من غير متصفح)
{
  class FakeInput {
    constructor(type = 'text') { this.tagName = 'INPUT'; this.type = type; this._v = ''; this.dataset = {}; this._attrs = {}; }
    get value() { return this._v; }
    set value(v) { this._v = String(v); }
    getAttribute(n) { return Object.prototype.hasOwnProperty.call(this._attrs, n) ? this._attrs[n] : null; }
    setAttribute(n, v) { this._attrs[n] = String(v); }
    closest() { return null; }
  }
  const doc = {
    activeElement: null,
    listeners: {},
    addEventListener(t, f) { this.listeners[t] = f; },
    querySelectorAll() { return []; }
  };
  const api = installArabicInputs({ doc, InputProto: FakeInput.prototype, observe: false });
  ok(!!api, 'التركيب رجع API');

  const el = new FakeInput('number');
  el.value = '650';
  ok(el.type === 'text', 'الخانة الرقمية بقت نص بكيبورد رقمي', el.type);
  ok(el.getAttribute('inputmode') === 'decimal', 'inputmode=decimal');
  ok(el.value === '650', 'اللي الكود بيقراه لاتيني دايمًا', el.value);
  ok(el._v === '650', 'اللي على الشاشة لاتيني وهي مش متحددة', el._v);

  // وقت التحرير: لاتيني
  doc.activeElement = el;
  el.value = '٦٥٠';
  ok(el._v === '650', 'وقت الكتابة بترجع لاتيني', el._v);

  // ونسيبها: عربي تاني
  doc.activeElement = null;
  el.value = el.value;
  ok(el._v === '650', 'بعد ما تسيبها لاتيني برضه', el._v);

  // الأرقام اللي بتتطلب أو تتنسخ بتفضل لاتيني
  const phone = new FakeInput('tel');
  phone.value = '01001234567';
  ok(phone._v === '01001234567', 'خانة التليفون لاتيني');
  const code = new FakeInput('text');
  code.dataset.keepLatin = '1';
  code.value = '12';
  ok(code._v === '12', 'خانة معلّمة keepLatin لاتيني');

  // الاختبار اللي بيفشل لو رقم لاتيني ظهر في حالة غير التحرير
  const shown = [];
  for (const v of ['0', '7', '325', '650', '14300.5', '2026', '1000000']) {
    const x = new FakeInput('text');
    x.value = v;
    shown.push(x._v);
  }
  const arabicLeft = shown.filter((v) => /[٠-٩]/.test(v));
  ok(arabicLeft.length === 0, 'مفيش رقم عربي في الخانات', arabicLeft.join(' | '));
  ok(shown[2] === '325' && shown[4] === '14300.5', 'العرض لاتيني صح', shown.join(' | '));
}

// ٤) التركيب مربوط في التطبيق فعلاً (لو اتشال، الاختبار يفشل)
{
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  ok(/import\s*\{[^}]*installArabicInputs[^}]*\}\s*from\s*'\.\/digits\.js'/.test(app), 'app.js بيستورد القاعدة');
  ok(/installArabicInputs\(/.test(app), 'app.js بيركّبها');
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  ok(availableOffline('digits.js'), 'digits.js متاح أوف لاين (جوه الحزمة أو في كاش الـsw)');
}

if (fails.length) {
  console.log('فشل ' + fails.length + ' من ' + (pass + fails.length));
  for (const f of fails) console.log(' - ' + f);
  process.exit(1);
}
console.log('نجح ' + pass + ' اختبار');
