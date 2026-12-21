import io

p = 'app.js'
s = io.open(p, encoding='utf-8').read()

helpers = '''/**
 * صرف خامات الأمر من المخزون — حساب واحد بيستخدمه زرار الأمر وزرار شاشة الشراء والقص.
 * بيرجّع الخطة والفرق اللي لسه ما اتصرفش (اللي اتصرف قبل كده لنفس الأمر مش بيتصرف تاني).
 */
function orderIssuePlan(orderId) {
  const order = (state.orders || []).find((o) => o.id === orderId);
  if (!order) return null;
  const S = state.settings || {};
  const report = materialsReport(order, S);
  const plan = planOrder(report, {
    deliveries: state.deliveries || [], issues: state.issues || [], offcuts: state.offcuts || [],
    returns: state.returns || [], adjustments: state.adjustments || [],
    kerfMm: (S.bar || {}).kerfMm || 4, endTrimMm: (S.bar || {}).endTrimMm || 10
  });
  const already = issuedForOrder(state.issues || [], orderId);
  return { order, plan, lines: issueLinesFromPlan(plan, already) };
}

/** سطر واحد لكل بند في قايمة الصرف: قطاع · جزء · لون — عدد الأعواد. */
function issueLineText(l) {
  const name = ((state.settings.profileSystems || {})[l.profileSystem] || {}).name || l.profileSystem || '';
  return `${name} · ${roleAr(l.role)}${l.color ? ' · ' + l.color : ''} — ${arDigits(l.bars)} ${arPlural(Number(l.bars) || 0, ['عود', 'عودين', 'أعواد', 'عود'])}`;
}

/**
 * صرف الخامات: بيعرض البنود جاهزة من قايمة القص، وبضغطة واحدة بتنزل من المخزون
 * وتتحسب على الأمر. من غير كده التكلفة تفضل تقديرية والربح مش حقيقي.
 */
async function issueMaterialsForOrder(orderId, { ask = true } = {}) {
  const planInfo = orderIssuePlan(orderId);
  if (!planInfo) { toast('الأمر مش موجود'); return { ok: false }; }
  const { plan, lines } = planInfo;
  if (!lines.length) {
    toast('الأمر ده اتصرف له كل اللي محتاجه');
    return { ok: false, empty: true };
  }
  const shortBars = (plan.rows || []).reduce((a, r) => a + Math.max(0, Number(r.barsNeeded) - Number(r.barsFromStock || 0)), 0);
  if (ask) {
    const body = 'الصرف من المخزون على الأمر ده:\\n' + lines.map((l) => '• ' + issueLineText(l)).join('\\n')
      + (shortBars > 0 ? `\\n\\nالمخزون مش كفاية: ناقص ${arDigits(shortBars)} — الصرف هيسجّل الرصيد بالسالب لحد ما التوريد يوصل.` : '')
      + '\\n\\nالكميات دي من قايمة القص بتاعة الأمر. تعديلها من شاشة «الشراء والقص».';
    if (!await confirmSheet(body, { okText: 'اصرف على الأمر', cancelText: 'رجوع', danger: shortBars > 0 })) return { ok: false, canceled: true };
  }
  const rec = issueRecord({
    orderId,
    orderLabel: `${(planInfo.order.customer && planInfo.order.customer.name ? planInfo.order.customer.name + ' · ' : '')}${planInfo.order.date || ''}`,
    date: todayISO(), lines, warehouseId: MAIN_WAREHOUSE_ID
  });
  rec.workshopId = wid();
  await db.put('issues', rec);
  state.issues = upsertIssue(state.issues || [], rec);
  const usedIds = (plan.rows || []).flatMap((r) => r.offcutIds || []);
  if (usedIds.length) {
    const before = new Map((state.offcuts || []).map((o) => [o.id, o]));
    const after = markOffcutsUsed(state.offcuts || [], usedIds, orderId, todayISO());
    for (const o of after) if (before.get(o.id) !== o) await db.put('offcuts', o);
    state.offcuts = after;
  }
  for (const d of plan.offcutRemainders || []) {
    const rem = offcutRecord({ profileSystem: d.profileSystem, role: d.role, color: d.color, lengthMm: d.lengthMm, orderId: null, date: todayISO(), warehouseId: MAIN_WAREHOUSE_ID });
    rem.remainderOf = d.remainderOf || null;
    await db.put('offcuts', rem);
    state.offcuts = [...(state.offcuts || []), rem];
  }
  toast(usedIds.length ? `اتصرف من المخزون · اتستخدم ${arDigits(usedIds.length)} باقة` : 'اتصرف من المخزون');
  return { ok: true, lines: lines.length, usedIds: usedIds.length };
}

'''

anchor = "function viewBuy(orderId) {"
assert s.count(anchor) == 1
s = s.replace(anchor, helpers + anchor, 1)

# زرار شاشة الشراء والقص يستخدم نفس الدالة
old_btn = """  $('#issueBtn', root).onclick = async () => {
    const shortBars = (plan.rows || []).reduce((a, r) => a + Math.max(0, Number(r.barsNeeded) - Number(r.barsFromStock || 0)), 0);
    if (shortBars > 0 && !window.confirm(`المخزون مش كفاية: ناقص ${shortBars} ${arPlural(shortBars, ['عود', 'عودين', 'أعواد', 'عود'])}. الصرف هيسجّل الرصيد بالسالب لحد ما التوريد يوصل. متأكد؟`)) return;"""
new_btn = """  $('#issueBtn', root).onclick = async () => {
    await issueMaterialsForOrder(orderId);
    viewBuy(orderId);
    return;
    // eslint-disable-next-line no-unreachable
    const shortBars = (plan.rows || []).reduce((a, r) => a + Math.max(0, Number(r.barsNeeded) - Number(r.barsFromStock || 0)), 0);
    if (shortBars > 0 && !window.confirm(`المخزون مش كفاية: ناقص ${shortBars} ${arPlural(shortBars, ['عود', 'عودين', 'أعواد', 'عود'])}. الصرف هيسجّل الرصيد بالسالب لحد ما التوريد يوصل. متأكد؟`)) return;"""
assert s.count(old_btn) == 1, 'issue btn'
s = s.replace(old_btn, new_btn, 1)

io.open(p, 'w', encoding='utf-8').write(s)
print('helpers + buy button ok')
