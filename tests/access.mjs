// اختبارات المستخدمين والصلاحيات
import assert from 'node:assert/strict';
import { ROLES, roleName, ROLE_ROUTES, canAccess, hashPin, newSalt, userRecord, verifyPin, usersOf, lockEnabled, addUser, removeUser, canRemoveUser } from '../access.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };
const ta = async (name, fn) => { await fn(); pass++; console.log('  ✓', name); };

t('أربع أدوار بأسماء عربية', () => {
  assert.equal(ROLES.length, 4);
  assert.deepEqual(ROLES.map((r) => r.key), ['owner', 'acc', 'tech', 'store']);
  assert.equal(roleName('acc'), 'محاسب');
  assert.equal(roleName('nope'), 'صاحب الورشة');
});

t('صاحب الورشة يشوف كل حاجة', () => {
  for (const p of ['/', '/reports', '/treasury', '/settings', '/design', '/stock']) assert.equal(canAccess('owner', p), true, p);
});

t('المحاسب يشوف التقارير والفلوس', () => {
  assert.equal(canAccess('acc', '/reports'), true);
  assert.equal(canAccess('acc', '/treasury'), true);
  assert.equal(canAccess('acc', '/invoice'), true);
  assert.equal(canAccess('acc', '/settings'), false);
});

t('الفني ممنوع من التقارير والفلوس', () => {
  assert.equal(canAccess('tech', '/reports'), false);
  assert.equal(canAccess('tech', '/treasury'), false);
  assert.equal(canAccess('tech', '/order'), true);
  assert.equal(canAccess('tech', '/shop'), true);
});

t('أمين المخزن يشوف المخزون مش أرباح', () => {
  assert.equal(canAccess('store', '/stock'), true);
  assert.equal(canAccess('store', '/purchases'), true);
  assert.equal(canAccess('store', '/reports'), false);
  assert.equal(canAccess('store', '/collections'), false);
});

t('مسار فيه معرّف بيمشي على أوله', () => {
  assert.equal(canAccess('tech', '/order/o-1'), true);
  assert.equal(canAccess('tech', '/reports/x'), false);
});

t('الفني: بيان العميل والأقساط والسعر مقفولين — الشغل مفتوح', () => {
  assert.equal(canAccess('tech', '/customer/c1'), true);
  assert.equal(canAccess('tech', '/customer/c1/statement'), false);
  assert.equal(canAccess('tech', '/order/o1'), true);
  assert.equal(canAccess('tech', '/order/o1/instalments'), false);
  assert.equal(canAccess('tech', '/order/o1/quote'), false);
  assert.equal(canAccess('tech', '/invoice/i1'), false);
});

t('أمين المخزن: سعر البيع مقفول، التوريد مفتوح', () => {
  assert.equal(canAccess('store', '/order/o1'), true);
  assert.equal(canAccess('store', '/order/o1/quote'), false);
  assert.equal(canAccess('store', '/customer/c1/statement'), false);
  assert.equal(canAccess('store', '/purchases'), true);
});

t('المحاسب: أعمار الديون والمصاريف مفتوحين', () => {
  assert.equal(canAccess('acc', '/aging'), true);
  assert.equal(canAccess('acc', '/expenses'), true);
  assert.equal(canAccess('acc', '/settings'), false);
});

t('مفيش خلط بادئات: /customers مش /customer', () => {
  assert.equal(canAccess('tech', '/customers'), true);   // مسار مسموح بنفسه
  assert.equal(canAccess('store', '/customers'), false); // مش في قايمته
  assert.equal(canAccess('store', '/customer'), false);
});

t('دور مش معروف بيرجع لصلاحيات المالك', () => {
  assert.equal(canAccess('weird', '/reports'), true);
});

t('كل مسار في الجداول يبدأ بـ /', () => {
  for (const [role, list] of Object.entries(ROLE_ROUTES)) for (const p of list) assert.ok(p === '*' || p.startsWith('/'), `${role} ${p}`);
});

ta('البين بيتحفظ كهاش مش كنص', async () => {
  const u = await userRecord({ name: 'منة', role: 'owner', pin: '1234' });
  assert.ok(u.pinHash && u.pinHash.length >= 8);
  assert.ok(!u.pinHash.includes('1234'));
  assert.equal(u.pin, undefined);
});

ta('نفس البين بيدّي نفس الهاش مع نفس الملح', async () => {
  const salt = newSalt();
  assert.equal(await hashPin('9999', salt), await hashPin('9999', salt));
  assert.notEqual(await hashPin('9999', salt), await hashPin('9998', salt));
});

ta('التحقق من البين', async () => {
  const u = await userRecord({ name: 'محاسب', role: 'acc', pin: '4321' });
  assert.equal(await verifyPin(u, '4321'), true);
  assert.equal(await verifyPin(u, '1234'), false);
  assert.equal(await verifyPin(u, ''), false);
});

ta('مستخدم من غير بين مايتحققش', async () => {
  const u = await userRecord({ name: 'فني', role: 'tech' });
  assert.equal(u.pinHash, null);
  assert.equal(await verifyPin(u, ''), false);
  assert.equal(await verifyPin(u, '1'), false);
});

t('دور غلط بيترجع مالك', async () => {
  const u = await userRecord({ name: 'x', role: 'hacker', pin: '1' });
  assert.equal(u.role, 'owner');
});

ta('القفل بيتفعّل لو فيه بين', async () => {
  const s = {};
  assert.equal(lockEnabled(s), false);
  addUser(s, await userRecord({ name: 'أ', role: 'owner' }));
  assert.equal(lockEnabled(s), false);
  addUser(s, await userRecord({ name: 'ب', role: 'acc', pin: '1111' }));
  assert.equal(lockEnabled(s), true);
  assert.equal(usersOf(s).length, 2);
});

ta('آخر مستخدم عنده بين مايتشالش', async () => {
  const s = {};
  const a = await userRecord({ name: 'أ', role: 'owner', pin: '1111' });
  addUser(s, a);
  assert.equal(canRemoveUser(s, a.id), false);
  const b = await userRecord({ name: 'ب', role: 'tech', pin: '2222' });
  addUser(s, b);
  assert.equal(canRemoveUser(s, a.id), true);
  removeUser(s, a.id);
  assert.equal(usersOf(s).length, 1);
  assert.equal(canRemoveUser(s, b.id), false);
});

t('مستخدم من غير بين يتشال براحته', async () => {
  const s = {};
  const a = await userRecord({ name: 'أ', role: 'owner', pin: '1111' });
  const b = await userRecord({ name: 'ب', role: 'tech' });
  addUser(s, a); addUser(s, b);
  assert.equal(canRemoveUser(s, b.id), true);
});

console.log(`\n✓ ${pass} اختبار ناجح (مستخدمين وصلاحيات)`);
