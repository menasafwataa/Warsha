// النسخة الاحتياطية الكاملة: كل ستورز الورشة بتتحفظ، الصور بترجع بنفس البايتات،
// وملفات النسخة القديمة (١٤ ستور) لسه بتترجع من غير ما تتكسر.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeBackup, encodeBackupFile, decodeBackupPayload, backupMissingStores, checkBackup, backupSummary, BACKUP_STORES, BACKUP_STORE_NAMES, PHOTO_BUDGET_BYTES } from '../backup.js';

let pass = 0;
const t = async (name, fn) => { await fn(); pass++; console.log('  ✓', name); };

// قائمة الستورز من db.js نفسها — الاختبار بيحرس القائمة، مش بيعتمد على نسخة منها
const dbSrc = readFileSync(new URL('../db.js', import.meta.url), 'utf8');
const allStores = eval('[' + dbSrc.match(/const STORES = \[([^\]]+)\]/)[1] + ']');
const syncStores = allStores.filter((n) => n.startsWith('sync'));

const photoBytes = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const photo = () => new Blob([new Uint8Array(photoBytes)], { type: 'image/jpeg' });

// صف واحد على الأقل في كل ستور، وكل صف فيه حقل مميز عشان نقارن
const seed = () => {
  const data = {};
  for (const name of BACKUP_STORES) {
    data[name] = [{ id: 'id-' + name, store: name, nested: { deep: [name, 1, true] }, at: '2026-12-13' }];
  }
  data.media = [{ id: 'id-media', blob: photo(), at: '2026-12-13', w: 10, h: 10 }];
  data.settings = [
    { key: 'main', value: { workshop: { name: 'ورشة' } } },
    { key: 'session-secret', value: { pin: 'x' } }
  ];
  return data;
};

const bytes = async (blob) => [...new Uint8Array(await blob.arrayBuffer())];

await t('كل ستورز الورشة في النسخة (مفيش ستور ناقص)', () => {
  const missing = allStores.filter((n) => !syncStores.includes(n) && !BACKUP_STORES.includes(n));
  assert.deepEqual(missing, [], missing.join(','));
  assert.equal(BACKUP_STORES.filter((n) => syncStores.includes(n)).length, 0);
});

await t('كل ستور ليه اسم عربي في الملخص', () => {
  for (const n of BACKUP_STORES) assert.ok(BACKUP_STORE_NAMES[n], n);
});

await t('نسخة كاملة: كل صف بيرجع بنفس بياناته', async () => {
  const data = seed();
  const file = await encodeBackupFile(makeBackup(data, { workshop: 'ورشة' }));
  const json = JSON.parse(JSON.stringify(file));
  const back = decodeBackupPayload(json);
  for (const name of BACKUP_STORES) {
    const rows = back.stores[name];
    assert.ok(Array.isArray(rows) && rows.length, name + ' فاضي');
    for (const row of rows) {
      const src = data[name].find((r) => r.id === row.id);
      if (!src) continue;
      assert.deepEqual({ ...row, blob: undefined }, { ...src, blob: undefined }, name);
    }
  }
});

await t('الصورة بترجع بنفس البايتات والنوع', async () => {
  const data = seed();
  const file = await encodeBackupFile(makeBackup(data, {}));
  const back = decodeBackupPayload(JSON.parse(JSON.stringify(file)));
  const row = back.stores.media.find((r) => r.id === 'id-media');
  assert.ok(row && row.blob instanceof Blob, 'الصورة مش Blob');
  assert.equal(row.blob.type, 'image/jpeg');
  assert.deepEqual(await bytes(row.blob), photoBytes);
});

await t('مفيش Blob بيتحول لكائن فاضي في الملف', async () => {
  const file = await encodeBackupFile(makeBackup(seed(), {}));
  const text = JSON.stringify(file);
  assert.ok(!text.includes('"blob":{}'), 'فيه Blob طلع فاضي');
  assert.ok(text.includes('__b64'), 'مفيش ترميز base64');
});

await t('صورة عدّت حد الحجم بتتعد وتتقال، مش بتتكتب فاضية', async () => {
  const big = new Blob([new Uint8Array(PHOTO_BUDGET_BYTES + 1)], { type: 'image/png' });
  const data = seed();
  data.media = [{ id: 'big', blob: big }];
  const file = await encodeBackupFile(makeBackup(data, {}));
  assert.equal(file.skippedPhotos, 1);
  assert.equal(file.stores.media[0].blob, undefined, 'الصورة اتكتبت فاضية');
});

await t('ملف نسخة قديمة (١٤ ستور) لسه بيترجع ومش بيتكسر', () => {
  const old = { app: 'sanaie-alumetal', version: 1, exportedAt: '2026-12-01T00:00:00.000Z', stores: { workshops: [{ id: 'w1' }], customers: [{ id: 'c1', name: 'عميل' }], rooms: [], designs: [] } };
  assert.equal(checkBackup(old).ok, true);
  const missing = backupMissingStores(old);
  assert.equal(missing.length, BACKUP_STORES.length - 4);
  assert.ok(missing.includes('purchaseRequests'));
  const back = decodeBackupPayload(old);
  assert.deepEqual(back.stores.customers, [{ id: 'c1', name: 'عميل' }]);
  assert.ok(backupSummary(old).includes('عميل'));
});

await t('الملخص بأسماء عربية، مفيش أسماء داخلية إنجليزي', async () => {
  const summary = backupSummary(await encodeBackupFile(makeBackup(seed(), {})));
  for (const raw of ['customers', 'designs', 'purchaseRequests', 'media', 'rooms']) assert.ok(!summary.includes(raw), raw);
  assert.ok(summary.includes('طلب شراء'));
});

await t('صفوف الإعدادات الحساسة مش بتطلع في النسخة', () => {
  const b = makeBackup(seed(), {});
  assert.equal(b.stores.settings.length, 1);
  assert.equal(b.stores.settings[0].key, 'main');
});

console.log(`\n${pass} اختبار ناجح (نسخة احتياطية كاملة)`);
