// المصروف بينزل من الحساب اللي اتدفع منه — خزنة أو بنك — مش من الخزنة بالكود.
// العيب: كل مصروف كان بيتسجل method:'cash' وaccountId بتاع الخزنة، فإيجار بتحويل
// بنكي كان بيطلّع الخزنة سالبة والبنك ما ينقصش.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { treasuryLedger, accountsOf } from '../treasury.js';

const settings = { currency: 'EGP' };
const accounts = accountsOf(settings);
const cash = accounts.find((a) => a.kind === 'cash') || accounts[0];
const bank = accounts.find((a) => a.kind === 'bank') || accounts[1];
assert.ok(cash && bank, 'الحسابات موجودة');

// أرصدة افتتاحية: خزنة −٢٦٢٫٥ · بنك ١١٢٫٥ (نفس أرقام المراجعة)
settings.treasury = {
  accounts: [
    { ...cash, opening: -262.5 },
    { ...bank, opening: 112.5 }
  ]
};
const base = { payments: [], supplierMoves: [], returns: [], transfers: [], reconciliations: [], wages: [] };
const bal = (docs) => {
  const l = treasuryLedger(settings, docs);
  const rows = l.accounts || l.rows || [];
  const get = (id) => (rows.find((r) => r.id === id) || {}).balance;
  return { cash: get(cash.id), bank: get(bank.id), total: Math.round((rows.reduce((a, r) => a + (Number(r.balance) || 0), 0)) * 100) / 100 };
};

const before = bal({ ...base, expenses: [] });
assert.equal(before.cash, -262.5, 'خزنة قبل');
assert.equal(before.bank, 112.5, 'بنك قبل');
assert.equal(before.total, -150, 'الإجمالي قبل');

// مصروف ١٠٠ من البنك
const onBank = bal({ ...base, expenses: [{ id: 'e1', date: '2026-12-10', amount: 100, accountId: bank.id, method: 'bank', currency: 'EGP' }] });
assert.equal(onBank.bank, 12.5, 'بنك بعد مصروف ١٠٠: ١١٢٫٥ → ١٢٫٥');
assert.equal(onBank.cash, -262.5, 'الخزنة زي ما هي');
assert.equal(onBank.total, -250, 'الإجمالي −٢٥٠');

// مصروف ١٠٠ من الخزنة
const onCash = bal({ ...base, expenses: [{ id: 'e2', date: '2026-12-10', amount: 100, accountId: cash.id, method: 'cash', currency: 'EGP' }] });
assert.equal(onCash.cash, -362.5, 'خزنة بعد مصروف ١٠٠');
assert.equal(onCash.bank, 112.5, 'البنك زي ما هو');
assert.equal(onCash.total, -250);

// الشاشة: الحساب إجباري ومش متعلق بالكود على الخزنة
{
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const view = app.slice(app.indexOf('function viewExpenses('));
  const body = view.slice(0, view.indexOf('\nfunction ', 10));
  assert.match(body, /id="exMethod"/, 'مفيش اختيار حساب في الفورم');
  assert.match(body, /اختار الحساب/, 'مفيش تحقق من اختيار الحساب');
  // المصاريف المتكررة لسه بتفترض الخزنة (سلوك قديم مقصود) — المهم إن فورم المصروف بيحفظ الحساب المختار
  const cashHits = (body.match(/accountForMethod\(state\.settings, 'cash'\)/g) || []).length;
  assert.ok(cashHits <= 1, 'لسه بيثبت الخزنة في أكتر من مكان: ' + cashHits);
  assert.match(body, /accountId: acc\.id/, 'الحساب المختار هو اللي بيتحفظ');
}

console.log('✓ expense-account: المصروف بينزل من الحساب المختار (بنك ١١٢٫٥ → ١٢٫٥ والخزنة ما اتغيّرتش)');
