// شاشة القص: «بواقي ترجع المخزون» و«هالك فعلي» لكل واحد نسبته (مش صفر و٤٨٪)
import assert from 'node:assert/strict';
import { cutList } from '../miter.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0;
const t = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

const S = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
const r = cutList([{ label: 'شباك', role: 'frame', netMm: 1200, count: 4, angleDeg: 90, psId: 'mac_jumbo100' }], S);

t('cutList بترجّع scrapPct وreusablePct', () => {
  assert.equal(typeof r.scrapPct, 'number');
  assert.equal(typeof r.reusablePct, 'number');
  assert.equal(typeof r.scrapMm, 'number');
});

t('النسب متسقة مع الأطوال', () => {
  const used = r.usedMm;
  assert.ok(used > 0);
  assert.equal(r.wastePct, Math.round((r.wasteMm / used) * 10000) / 100);
  assert.equal(r.reusablePct, Math.round((r.reusableMm / used) * 10000) / 100);
  assert.equal(r.scrapPct, Math.round((r.scrapMm / used) * 10000) / 100);
});

t('بواقي + هالك = إجمالي الهالك', () => {
  assert.ok(Math.abs((r.scrapPct + r.reusablePct) - r.wastePct) < 0.05, `${r.scrapPct} + ${r.reusablePct} ≠ ${r.wastePct}`);
  assert.ok(r.scrapMm + r.reusableMm === r.wasteMm);
});

t('الهالك الفعلي أصغر من إجمالي الهالك لما فيه بواقي صالحة', () => {
  assert.ok(r.reusableMm > 0, 'فيه بواقي صالحة');
  assert.ok(r.scrapPct < r.wastePct, 'الهالك الفعلي مش هو إجمالي الهالك');
});

console.log(`\n✓ ${pass} اختبار ناجح (تقسيم الهالك في القص)`);
