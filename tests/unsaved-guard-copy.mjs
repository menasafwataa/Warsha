// حارس «لسه ما اتحفظش»: كلام مفهوم لصاحب ورشة، وزرار واحد لكل حاجة.
// العيب اللي الملف ده بيمنعه: شاشة مالهاش حفظ كانت بتطلع زرارين بيعملوا نفس الحاجة
// («ارجع للشاشة عشان تحفظ» + «كمّل هنا»)، والكلام بيقول «احفظ» ومفيش حفظ أصلًا.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

// زرار الحفظ بيظهر بس لما يكون فيه دالة حفظ
assert.ok(/const canSave=!!saveScreenDraft;/.test(app), 'مفيش تفريق بين شاشة فيها حفظ وشاشة مالهاش');
assert.ok(/\$\{canSave\?`<button class="btn primary block" id="unsavedSave">/.test(app), 'زرار الحفظ لسه بيظهر في الشاشات اللي مالهاش حفظ');
assert.ok(/if\(saveBtnNow\)saveBtnNow\.onclick/.test(app), 'زرار الحفظ مش محمي لو مش موجود');

// الكلام واضح ومش متكرر
assert.ok(/stay:'رجّعني للشاشة'/.test(app), 'كلمة زرار الرجوع مش واضحة');
assert.ok(!/stay:'ارجع للشاشة عشان تحفظ'/.test(app), 'لسه فيه «ارجع للشاشة عشان تحفظ» في شاشة مالهاش حفظ');
assert.ok(/leave:'سيب من غير حفظ'/.test(app), 'مفيش زرار خروج واضح');
assert.ok(/titleNoSave:'فيه كلام مش هيتحفظ'/.test(app), 'عنوان الشاشة اللي مالهاش حفظ مش واضح');
assert.ok(/bodyNoSave:'الشاشة دي مفيش فيها زرار حفظ/.test(app), 'مفيش تفسير للشاشة اللي مالهاش حفظ');

// الخروج فعلًا بيلغي المسودة ويمشي
assert.ok(/\$\('#unsavedLeave',doc\)\.onclick=\(\)=>\{discardScreenDraft\?\.\(\);go\(\);\}/.test(app), 'زرار الخروج مش بيلغي المسودة');

// والكلام العربي مش فيه كلمة مبرمجين
for (const bad of ['draft', 'state', 'undefined', 'null']) {
  assert.ok(!new RegExp("titleNoSave':'[^']*" + bad, 'i').test(app), 'كلمة مبرمجين في النص: ' + bad);
}
console.log('✓ 11 اختبار ناجح (حارس الكلام اللي ما اتحفظش)');
