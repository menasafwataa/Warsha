// دفع فلوس من الخزنة أكبر من رصيدها: البرنامج ما بيمنعش (قاعدة «لا نمنع السالب»)،
// بس بيسأل قبل الحفظ ويقول الرصيد الناتج — عشان الغلطة تبان قبل الحفظ مش بعده.
// المكانين: سند دفع لمورد، ودفعات/سلف الصنايعية.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

const check = (anchor, name) => {
  const i = app.indexOf(anchor);
  assert.ok(i > 0, 'مفيش سؤال تأكيد في ' + name);
  const block = app.slice(i, i + 1400);
  assert.ok(/const after = Math\.round\(\(before - (amount|amt)\)/.test(block), name + ': السؤال مش بيحسب الرصيد الناتج');
  assert.ok(/if \(after < 0\)/.test(block), name + ': السؤال مش مربوط بالرصيد السالب');
  assert.ok(/confirmSheet\(/.test(block), name + ': مفيش شيت تأكيد');
  assert.ok(/if \(!ok\w*\) return;|if \(!ok\w*\) \{/.test(block), name + ': الإلغاء مش بيمنع الحفظ');
  assert.ok(!/blockSave\(/.test(block) && !/throw /.test(block), name + ': بقى منع مش تحذير');
  return block;
};

check("kind === 'payment' && rec.method && rec.method !== 'cheque'", 'سند الدفع للمورد');
const sheet = check("cashChoice && (!cashSel || cashSel.value === 'cash')", 'دفعات الصنايعية');
assert.ok(/if \(btn\) btn.disabled = false; return;/.test(sheet), 'دفعات الصنايعية: الزرار بيفضل مقفول بعد الإلغاء');
assert.ok(/بعد الدفعة — تكمل؟/.test(sheet), 'نص السؤال مش واضح');
const exp = check("$('#addEx').onclick", 'المصروفات');
assert.ok(/بعد المصروف — تكمل؟/.test(exp), 'نص سؤال المصروف مش واضح');
console.log('✓ 17 اختبار ناجح (تأكيد الخزنة قبل الحفظ: سند دفع · دفعات صنايعية · مصروفات)');
