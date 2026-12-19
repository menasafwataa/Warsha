// عمود سعر المتر المربع لازم يقول «مربع» — الرقم جوه الخانة سعر م²
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
assert.ok(i18n.includes("'inv.perM': 'سعر المتر المربع'"), 'اللابل العربي لسه «سعر المتر»');
assert.ok(i18n.includes("'inv.perM': 'Price per m²'"), 'اللابل الإنجليزي لسه per m');
assert.ok(!i18n.includes("'inv.perM': 'Price per m',"), 'فيه لابل قديم');
assert.ok(i18n.includes("'glass.perM2': 'سعر المتر المربع'"), 'عمود الزجاج لسه «سعر المتر»');
console.log('\n✓ 4 اختبار ناجح (سعر المتر المربع)\n');
