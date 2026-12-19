// صرف أعواد للدهان أكتر من المتاح: تحذير صريح بدل مخزون بالسالب
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { paintingMovements } from '../painting.js';

const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const start = app.indexOf('function viewPainting(');
const end = app.indexOf('function orderForDoc(', start);
const view = app.slice(start, end);
assert.ok(view.includes('paint.overIssueAsk'), 'بيسأل قبل الصرف الزيادة');
assert.ok(view.includes('paint.overIssueStop'), 'وبيقول ليه ما اتحفظش');
assert.ok(view.indexOf('overIssueAsk') < view.indexOf("db.put('paintings'"), 'السؤال قبل الكتابة');
assert.ok(!view.includes('العود المرفوض مايرجعش مخزون'), 'النص القديم المتناقض اتشال');
assert.ok(view.includes("t('paint.sub')"), 'الشرح من القاموس ومطابق للسلوك');

// السلوك نفسه: المرفوض بيرجع توريد، والمقبول لأ
const batch = { id: 'b1', date: '2026-12-19', pricePerBar: 50, lines: [{ profileSystem: 'ref', role: 'frame', color: 'أبيض', bars: 4, barLengthMm: 6000 }] };
const ret = { id: 'r1', batchId: 'b1', date: '2026-12-19', lines: [{ profileSystem: 'ref', role: 'frame', color: 'أبيض', accepted: 3, rejected: 1, barLengthMm: 6000 }] };
const moves = paintingMovements(batch, [ret]);
const del = moves.filter((m) => m.kind === 'delivery');
assert.equal(del.length, 1);
assert.equal(del[0].bars, 1, 'المرفوض بس اللي بيرجع');
assert.equal(moves.filter((m) => m.kind === 'scrap').length, 1, 'والمرفوض خسارة في الهالك');

console.log('\n✓ 7 اختبار ناجح (صرف الدهان) \n');
