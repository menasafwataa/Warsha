// مسودة راجعة بتقول إنها رجعت، وسعر المتر بيقول سريانه على الجديد
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
assert.ok(/const draftRestored = !existing && !!savedDraft/.test(app), 'مفيش كشف للمسودة الراجعة');
assert.ok(/ed\.draftRestored/.test(app) && /ed\.startNew/.test(app), 'مفيش شريط ولا زرار');
assert.ok(/db\.del\('settings', editorDraftKey\)/.test(app), 'زرار «ابدأ جديد» مش بيمسح المسودة');
assert.ok(/t\('set\.priceScope'\)/.test(app), 'مفيش سطر سراية السعر');
for (const k of ['ed.draftRestored','ed.startNew','set.priceScope']) {
  assert.ok(i18n.includes(`'${k}'`), 'مفتاح ناقص ' + k);
}
console.log('\n✓ 7 اختبار ناجح (المسودة وسعر المتر)\n');
