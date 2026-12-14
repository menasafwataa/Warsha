import assert from 'node:assert/strict';
// عدد درف الوحدة الجديدة في شاشة التصميم: قاعدة الورشة (٧٥ سم وأكثر = درفتين، أقل = درفة).
// الوحدات المحفوظة بتفضل بعدد درفها — مفيش إعادة كتابة صامتة لتصميم قديم.
import { leavesForWidth, syncDesignUnits, newDesign } from '../designs.js';
import { placeUnit } from '../rooms.js';
import { orderTakeoff } from '../takeoff.js';
import { DEFAULT_SETTINGS } from '../settings.js';
import { readFileSync } from 'node:fs';

let pass = 0; const fails = [];
const ok = (n, c, x = '') => { c ? pass++ : fails.push(n + (x ? ' — ' + x : '')); };

// ١. القاعدة نفسها
ok('٦٠ سم = درفة واحدة', leavesForWidth(60) === 1, String(leavesForWidth(60)));
ok('٧٤٫٩ سم = درفة واحدة', leavesForWidth(74.9) === 1, String(leavesForWidth(74.9)));
ok('٧٥ سم = درفتين', leavesForWidth(75) === 2, String(leavesForWidth(75)));
ok('٩٠ سم = درفتين', leavesForWidth(90) === 2, String(leavesForWidth(90)));
ok('عرض نصّي «80» = درفتين', leavesForWidth('80') === 2, String(leavesForWidth('80')));
ok('عرض مش معروف = درفة واحدة', leavesForWidth(undefined) === 1, String(leavesForWidth(undefined)));

// ٢. شاشة التصميم بتستخدم القاعدة، ومفيش قيمة ثابتة قديمة
const src = readFileSync(new URL('../design.js', import.meta.url), 'utf8');
ok('design.js مبقاش فيه «? 2 : 2»', !src.includes("t.tier === 'base' || t.tier === 'tall' ? 2 : 2"));
ok('design.js بيستخدم leavesForWidth عند إضافة وحدة', /leaves:\s*leavesForWidth\(/.test(src));

// ٣. الحصر بيجمع الدرف من الوحدة نفسها
const S = DEFAULT_SETTINGS;
const unit = (id, w, leaves) => ({ id, system: 'kitchen', kind: 'door', tier: 'base', widthCm: w, heightCm: 85, leaves, color: 'أبيض', profileSystem: '' });
const order = { id: 'o1', customer: { name: 'ع' }, material: 'aluminium', units: [unit('a', 60, leavesForWidth(60)), unit('b', 90, leavesForWidth(90))] };
const t = orderTakeoff(order, S);
ok('الحصر جمع درفتين (١ + ٢)', t.leaves === 3, String(t.leaves));

// ٤. وحدة محفوظة بعدد درف مخالف للقاعدة ما بتتغيّرش
const d = newDesign({ name: 'مطبخ', widthCm: 400, heightCm: 300 });
const w0 = d.room.walls[0];
const placed = placeUnit(w0, { kind: 'base', widthCm: 60, offsetCm: 20, leaves: 2 });
d.room.walls = d.room.walls.map((w) => (w.id === w0.id ? placed.wall : w));
const synced = syncDesignUnits(d, S);
const saved = synced[0];
ok('الوحدة المحفوظة فضلت درفتين', saved && Number(saved.leaves) === 2, saved ? String(saved.leaves) : 'missing');
ok('عدد وحدات التصميم المحفوظ زي ما هو', synced.length === 1, String(synced.length));

console.log(`pass ${pass}` + (fails.length ? `\nfail ${fails.length}\n- ${fails.join('\n- ')}` : ''));
process.exit(fails.length ? 1 : 0);
