// مرحلة التركيب ومرحلة الأمر ما يتعارضوش
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { setStage, deliveryOf } from '../install.js';
import { moveOrderStage, stageOf } from '../model.js';

const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(app.includes('PROD_STAGE_OF_INSTALL'), 'فيه خريطة بين المرحلتين');
const map = { made: 'making', ready: 'making', delivered: 'installing', installed: 'done' };
for (const [k, v] of Object.entries(map)) {
  assert.ok(new RegExp(`${k}: '${v}'`).test(app), `خريطة ${k} → ${v}`);
}

// السلوك: نقل الأمر لـ«اتركّب» بيخلي الأمر «تم»
const order = { id: 'o1', status: 'making', delivery: { stage: 'ready' } };
const after = moveOrderStage(setStage(order, 'installed', { date: '2026-12-19' }), map.installed, '2026-12-19');
assert.equal(deliveryOf(after).stage, 'installed');
assert.equal(stageOf(after), 'done', 'الأمر نفسه بقى تم');
assert.equal(after.status, 'done');

// و«اتسلّم» → «تركيب»
const delivered = moveOrderStage(setStage(order, 'delivered', { date: '2026-12-19' }), map.delivered, '2026-12-19');
assert.equal(stageOf(delivered), 'installing');

console.log('\n✓ 7 اختبار ناجح (مراحل الأمر والتركيب)\n');
