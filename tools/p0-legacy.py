import io
base = '/workspace/Warsha/'

# ---------- model.js: normalizers ----------
p = base + 'model.js'
s = io.open(p, encoding='utf-8').read()
anchor = "export function orderRecord(draft, computed, settings = null) {"
assert anchor in s
add = '''/**
 * سجل أمر قديم (اتكتب قبل ما الحقول دي توجد) بيتظبط عند الفتح:
 * كل مصفوفة بتبقى مصفوفة، وكل كائن بيمشي على حاله. من غير كده أي شاشة بتنادي
 * `.map` على `lines` أو `units` مش موجودة كانت بتقع على أي أمر قديم.
 */
export function normalizeOrderRecord(o = {}) {
  const out = { ...o };
  for (const k of ['units', 'lines', 'extras', 'extraLines', 'stageHistory', 'wages', 'photos', 'payments']) {
    if (!Array.isArray(out[k])) out[k] = [];
  }
  if (!out.customer || typeof out.customer !== 'object') out.customer = {};
  if (!out.priceByType || typeof out.priceByType !== 'object') out.priceByType = {};
  if (out.discount && typeof out.discount !== 'object') out.discount = { type: 'amount', value: 0, amount: 0 };
  return out;
}

/** نفس الحكاية للفاتورة: سطور ومصاريف وعملة، من غير ما الشاشة تقع. */
export function normalizeInvoiceRecord(inv = {}) {
  const out = { ...inv };
  for (const k of ['lines', 'extras', 'extraLines']) {
    if (!Array.isArray(out[k])) out[k] = [];
  }
  if (!out.customer || typeof out.customer !== 'object') out.customer = {};
  return out;
}

''' + anchor
s = s.replace(anchor, add, 1)
io.open(p, 'w', encoding='utf-8').write(s)

# ---------- app.js ----------
p = base + 'app.js'
s = io.open(p, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert a in s, a[:80]
    s = s.replace(a, b, n)

# import
rep("import { setMoneyLang, moneyLang, stageLabel, emptyDraft, defaultUnit, computeOrder,",
    "import { normalizeOrderRecord, normalizeInvoiceRecord, setMoneyLang, moneyLang, stageLabel, emptyDraft, defaultUnit, computeOrder,")

# migration at load, next to the unit-calc migration
rep("""  try { await migrateUnitCalc(); } catch (err) { void err; }""",
    """  try { await migrateUnitCalc(); } catch (err) { void err; }
  try { await migrateLegacyRecords(); } catch (err) { void err; }""")
rep("""async function migrateInvoicePaidField() {""",
    """/**
 * ترحيل السجلات القديمة: أوامر وفواتير اتكتبت قبل وجود units/lines كانت بتوقّع
 * شاشتها (`.map` على undefined). بنظبطها مرة واحدة وبنحفظها.
 */
async function migrateLegacyRecords() {
  let fixed = 0;
  for (const [store, fn] of [['orders', normalizeOrderRecord], ['invoices', normalizeInvoiceRecord]]) {
    let rows = [];
    try { rows = await db.getAll(store); } catch (e) { continue; }
    for (const row of rows) {
      const next = fn(row);
      const changed = ['units', 'lines', 'extras', 'extraLines'].some((k) => Array.isArray(next[k]) && !Array.isArray(row[k]));
      if (!changed) continue;
      try { await db.put(store, next); fixed += 1; } catch (e) { void e; }
    }
  }
  if (fixed) {
    await loadAll();
  }
  return fixed;
}

async function migrateInvoicePaidField() {""")

# the two unguarded map sites
rep("""    units: o.units.map((u) => ({ ...u })), extras: (o.extras || []).map((e) => ({ ...e })),""",
    """    units: (o.units || []).map((u) => ({ ...u })), extras: (o.extras || []).map((e) => ({ ...e })),""")
rep("""      ${o.lines.map((l) => {""", """      ${(o.lines || []).map((l) => {""")
rep("""          ${o.lines.map((l) => `<tr><td>${esc(l.name)}""",
    """          ${(o.lines || []).map((l) => `<tr><td>${esc(l.name)}""")
rep("""          ${o.lines.map((l) => `<div class="sum"><span>${esc(l.profileName || '')}""",
    """          ${(o.lines || []).map((l) => `<div class="sum"><span>${esc(l.profileName || '')}""")
rep("""        ${o.lines.map((l) => `<div class="sum"><span>${esc(l.profileName)}""",
    """        ${(o.lines || []).map((l) => `<div class="sum"><span>${esc(l.profileName)}""")

# normalize on open (belt and braces, even before the migration finishes)
rep("""function viewOrder(id) {
  const o = state.orders.find((x) => x.id === id);
  if (!o) { location.hash = '#/orders'; return; }""",
    """function viewOrder(id) {
  const found = state.orders.find((x) => x.id === id);
  if (!found) { location.hash = '#/orders'; return; }
  // سجل قديم من غير units/lines: بيتظبط هنا كمان، مش بس في الترحيل
  const o = normalizeOrderRecord(found);""")

# friendlier fatal screen
rep("""  if (v) v.innerHTML = `<div class="card"><b>حصل خطأ في التشغيل</b><div class="muted" style="margin-top:6px;direction:ltr;text-align:left">${esc(msg)}</div>
    <p class="muted">اقفل التطبيق وافتحه تاني. لو اتكرر، التحديث ممكن يكون ناقص.</p></div>`;""",
    """  const recordProblem = /reading 'map'|undefined|null/i.test(msg);
  if (v) v.innerHTML = `<div class="card"><b>${esc(t(recordProblem ? 'fatal.record' : 'fatal.title'))}</b><div class="muted" style="margin-top:6px;direction:ltr;text-align:left">${esc(msg)}</div>
    <p class="muted">${esc(t('fatal.hint'))}</p>
    <a class="btn primary block" href="#/orders" style="margin-top:8px;text-align:center">${esc(t('fatal.back'))}</a></div>`;""")
io.open(p, 'w', encoding='utf-8').write(s)

# ---------- i18n ----------
p = base + 'i18n.js'
s = io.open(p, encoding='utf-8').read()
ar = """    'fatal.title': 'حصل خطأ في التشغيل',
    'fatal.record': 'السجل ناقص بيانات — محتاج ترحيل',
    'fatal.hint': 'اقفل التطبيق وافتحه تاني. لو اتكرر، خُد نسخة احتياطية وابعتلنا السجل.',
    'fatal.back': 'رجوع للأوامر',
"""
en = """    'fatal.title': 'Something went wrong',
    'fatal.record': 'This record is missing data — it needs migrating',
    'fatal.hint': 'Close the app and open it again. If it repeats, take a backup and send us the record.',
    'fatal.back': 'Back to work orders',
"""
a = "    'settings.saved': 'الإعدادات اتحفظت',"
assert a in s
s = s.replace(a, a + "\n" + ar.rstrip('\n'), 1)
a = "    'settings.saved': 'Settings saved',"
assert a in s
s = s.replace(a, a + "\n" + en.rstrip('\n'), 1)
io.open(p, 'w', encoding='utf-8').write(s)
print('ok')
