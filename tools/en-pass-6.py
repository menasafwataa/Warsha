import io
base = '/workspace/Warsha/'

# ---------- ui-map: helper + the estimate item names ----------
p = base + 'ui-map.js'
s = io.open(p, encoding='utf-8').read()
s = s.rstrip() + """

// أسماء بنود برنامجية (مش بيانات ورشة) بتتطبع جوه جملة — بندرجها هنا ونترجمها بند بند.
Object.assign(UI_MAP, {
  'إكسسوارات (بكرة/كالون/مفصلة/مقبض/شبك)': 'Accessories (roller / lock / hinge / handle / mesh)',
  'نسبة الهالك': 'Waste %', 'سماحية القص': 'Cut allowance',
  'أجرة تصنيع المتر منفصلة': 'Separate fabrication wage per m²',
  'كيلو قطاعات شبابيك': 'Window profiles per kg', 'كيلو قطاعات أبواب': 'Door profiles per kg',
  'كيلو قطاعات مطابخ': 'Kitchen profiles per kg', 'متر تانجو': 'Tango per metre',
  'متر BS كبير': 'BS large per metre', 'متر BS صغير': 'BS small per metre',
  'مثال: كليبس': 'e.g. clip', 'مثال: زجاج حليبي ٦ مم': 'e.g. frosted glass 6 mm',
  'مثال: الأسعار سارية ١٥ يوم': 'e.g. prices valid for 15 days',
  'مثال: رمادي مطفي': 'e.g. matt grey', 'مثال: ٦٠٠٠': 'e.g. 6000'
});

/** نص واجهة بالإنجليزي لو موجود في الخريطة، وإلا زي ما هو. */
export function uiText(ar) {
  const k = String(ar == null ? '' : ar).trim();
  return UI_MAP[k] || ar;
}
"""
io.open(p, 'w', encoding='utf-8').write(s)

# ---------- app.js ----------
p = base + 'app.js'
s = io.open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert a in s, a[:80]
    s = s.replace(a, b, 1)

rep("import { translateUi, watchUi } from './ui-map.js';",
    "import { translateUi, watchUi, uiText } from './ui-map.js';")

# market estimates: item names through uiText, honest English copy
rep("""          ${est.rows.map((r) => `<div class="sum"><span>${esc(r.label)}</span>""",
    """          ${est.rows.map((r) => `<div class="sum"><span>${esc(uiText(r.label))}</span>""")
rep("""          ${(est.unknown || []).length ? `<p class="muted" style="font-size:12px;margin-top:6px">${t('est.unknown', { list: est.unknown.join(' · ') })}</p>` : ''}""",
    """          ${(est.unknown || []).length ? `<p class="muted" style="font-size:12px;margin-top:6px">${t('est.unknown', { list: est.unknown.map((x) => uiText(x)).join(' · ') })}</p>` : ''}""")

# work order: marble/drawers lines and the deposit line
rep("""        ${o.deposit && tv.amount != null ? `<div class="muted">عربون ${egp(o.deposit)} · الباقي ${egp(tv.amount - o.deposit)}</div>` : ''}`;""",
    """        ${o.deposit && tv.amount != null ? `<div class="muted">${esc(t('ord.depositLine', { a: egp(o.deposit), b: egp(tv.amount - o.deposit) }))}</div>` : ''}`;""")
rep("""      ${o.deposit ? `<div class="sum"><span>العربون</span><span>${egp(o.deposit)}</span></div>""",
    """      ${o.deposit ? `<div class="sum"><span>${esc(t('ord.deposit'))}</span><span>${egp(o.deposit)}</span></div>""")

# version line in settings
rep("""${esc(t('set.version', { v: APP_VERSION }))}""", """${esc(t('set.version', { v: APP_VERSION }))}""") if "set.version" in s else None
io.open(p, 'w', encoding='utf-8').write(s)
print('ok')
