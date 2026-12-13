// التصميم: بنود من الأوضة، سعر من نفس computeOrder، بصمة بتتغير مع التعديل، وأمر شغل منه.
import { newDesign, syncDesignUnits, designTotals, designHash, touchDesign, designIsNewerThanOrder, orderDraftFromDesign, designAsOrder, designDraftForOrder, designOrderDiff } from '../designs.js';
import { placeUnit, addOpening, roomAreaM2 } from '../rooms.js';
import { DEFAULT_SETTINGS } from '../settings.js';
import { makeBackup, checkBackup, encryptBackup, decryptBackup, backupRecordsWithMedia, validatedRestoreData } from '../backup.js';

let pass = 0; const fails = [];
const ok = (n, c, x = '') => { c ? pass++ : fails.push(n + (x ? ' — ' + x : '')); };
const S = DEFAULT_SETTINGS;

// تصميم بأوضة مستطيلة + فتحة شباك + وحدة أرضي
let d = newDesign({ name: 'مطبخ النور', customer: { name: 'ورشة النور' }, widthCm: 400, heightCm: 300 });
const wall0 = d.room.walls[0];
const withOp = addOpening(wall0, { kind: 'window', widthCm: 120, heightCm: 140, offsetCm: 0 });
ok('مساحة الأوضة ١٢ م² مش مساحة الوحدات', roomAreaM2(d.room) === 12, String(roomAreaM2(d.room)));
ok('الفتحة اتضافت على الحيطة', withOp.ok, withOp.error || '');
d.room.walls = d.room.walls.map((w) => (w.id === wall0.id ? withOp.wall : w));
const withUnit = placeUnit(d.room.walls[0], { kind: 'base', widthCm: 60, heightCm: 85 });
ok('الوحدة اتضعت', withUnit.ok, withUnit.error || '');
d.room.walls = d.room.walls.map((w, i) => (i === 0 ? withUnit.wall : w));

const units = syncDesignUnits(d);
ok('الفتحة بقت بند', units.some((u) => u.openingId === withOp.opening.id), JSON.stringify(units.map((u) => u.kind)));
ok('الوحدة بقت بند', units.some((u) => u.fromDesign === withUnit.placed.id), JSON.stringify(units.map((u) => u.system)));
ok('البنود بنفس شكل بند الأمر', units.every((u) => u.id && u.system && u.widthCm > 0 && u.heightCm > 0 && 'leaves' in u));

// السعر من computeOrder
d.pricing.pricePerM2 = 5500;
const totals = designTotals(d, S);
ok('السعر اتحسب', totals.total > 0, String(totals.total));
ok('فيه بنود مسعّرة', totals.lines.length > 0, String(totals.lines.length));

// البصمة
const h1 = designHash(d);
const h2 = designHash({ ...d, pricing: { ...d.pricing, pricePerM2: 6000 } });
ok('تغيير السعر بيغيّر البصمة', h1 !== h2);
ok('نفس المحتوى = نفس البصمة', designHash(d) === h1);

// تعديل أحدث من الأمر
const order = { id: 'o1', designRef: { designId: d.id, hash: h1 } };
ok('الأمر متطابق: مفيش تنبيه', designIsNewerThanOrder({ ...d, orderId: 'o1' }, order) === false);
ok('بعد تعديل السعر: فيه تعديل أحدث', designIsNewerThanOrder({ ...d, orderId: 'o1', pricing: { ...d.pricing, pricePerM2: 6000 } }, order) === true);
ok('تصميم من غير أمر: مفيش تنبيه', designIsNewerThanOrder(d, order) === false);

// أمر شغل من التصميم
const draft = orderDraftFromDesign({ ...d, units });
ok('الأمر بياخد نفس البنود', draft.units.length === units.length, `${draft.units.length} vs ${units.length}`);
ok('الأمر بياخد سعر المتر', draft.pricePerM2 === 5500, String(draft.pricePerM2));
ok('الأمر عارف التصميم', draft.designId === d.id && !!draft.designHash);
ok('نسخة مش مرجع', draft.units[0] !== units[0]);

// touchDesign بيحدّث البصمة والوقت
const touched = touchDesign({ ...d, units: [] });
ok('التصميم بعد اللمسة له بصمة', !!touched.hash && touched.hash === designHash(touched));
ok('الوقت اتحدّث', !!touched.updatedAt);

// ===== اختبار الاسترجاع الكامل: التصميم بيلف في النسخة الاحتياطية ويرجع زي ما هو =====
const design2 = { ...touchDesign({ ...d }), id: 'design-test-1', orderId: 'o-1' };
const workshop = { id: 'w-1', name: 'ورشة النور' };
const data = { workshops: [workshop], designs: [design2], rooms: [{ id: 'r-1', name: 'أوضة' }], customers: [{ id: 'c-1', name: 'ورشة النور' }] };
const plain = makeBackup(data, { workshop: 'ورشة النور' });
const chk = checkBackup(plain);
ok('النسخة بتتقبل وفيها تصميم', chk.ok && chk.counts.designs === 1 && chk.counts.rooms === 1, JSON.stringify(chk));
const sealed = await encryptBackup(plain, 'كلمة-سر-قوية-123');
const opened = await decryptBackup(sealed, 'كلمة-سر-قوية-123');
const back = checkBackup(opened);
ok('النسخة المشفرة بتفتح وترجع التصميم', back.ok && back.counts.designs === 1, JSON.stringify(back));
ok('التصميم رجع بنفس البصمة والسعر', opened.stores.designs[0].hash === designHash(design2)
  && JSON.stringify(opened.stores.designs[0].units) === JSON.stringify(design2.units)
  && opened.stores.designs[0].orderId === 'o-1');
const complete = await backupRecordsWithMedia({ workshops: [workshop], designs: [design2], settings: [], media: [] });
const names = Object.keys(complete.stores);
const restored = validatedRestoreData(complete, names);
ok('الاسترجاع الكامل بيرجع التصميم', restored.designs.length === 1 && restored.designs[0].id === 'design-test-1'
  && restored.designs[0].hash === designHash(design2));
let rejected = false;
try { validatedRestoreData({ ...complete, stores: { ...complete.stores, designs: [{ name: 'من غير رقم' }] } }, names); } catch { rejected = true; }
ok('الاسترجاع بيرفض تصميم من غير رقم', rejected);

// ===== عرض السعر من التصميم بنفس قالب الأمر =====
const asOrder = designAsOrder(d, S);
ok('التصميم بيطلع في شكل أمر', asOrder.id === `design:${d.id}` && asOrder.isDesignQuote === true, asOrder.id);
ok('نفس البنود ونفس الإجمالي', asOrder.units.length === designTotals(d, S).units.length
  && asOrder.total === designTotals(d, S).total, `${asOrder.total} vs ${designTotals(d, S).total}`);
ok('نفس شكل بنود الأمر', (asOrder.units || []).every((u) => u.system && u.widthCm > 0 && 'leaves' in u));
ok('العميل والتاريخ موجودين', !!asOrder.customer && /^\d{4}-\d{2}-\d{2}$/.test(asOrder.date), asOrder.date);

// ===== فرق التصميم بعد الأمر =====
const asOrder2 = designAsOrder(d, S);
const wider = { ...d, room: { ...d.room, walls: d.room.walls.map((w, i) => (i === 0 ? { ...w, placed: (w.placed || []).map((p) => ({ ...p, widthCm: 90 })) } : w)) } };
const diff = designOrderDiff(asOrder2, wider, S);
ok('الفرق بيلاقي البند اللي اتغير', diff.changed.length === 1 && diff.changed[0].from.size !== diff.changed[0].to.size,
  JSON.stringify(diff.changed.map((c) => `${c.from.size} → ${c.to.size}`)));
ok('الفرق بيقول مفيش بند اتشال', diff.removed.length === 0 && diff.added.length === 0);
const sameDiff = designOrderDiff(asOrder2, d, S);
ok('نفس التصميم مفيش فرق', sameDiff.empty === true && sameDiff.changed.length === 0);

console.log(`${pass} نجح${fails.length ? `\n✗ ${fails.length} فشل\n  - ` + fails.join('\n  - ') : ''}`);
if (fails.length) process.exit(1);
