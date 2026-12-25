// المستهلكات: لزق قايمة أسعار من ملف المورد بدل ما يدخل ١٩ سعر بإيده.
// السطر: «اسم البند» وبعده السعر، بأي فاصل (تاب، فاصلة، شرطة، مسافات).
// الاسم ممكن يكون فيه مسافات، فالسعر هو آخر رقم في السطر — والباقي اسم.

const num = (v) => {
  const n = typeof v === 'string'
    ? Number(String(v).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/[،,\s]/g, ''))
    : v;
  return Number.isFinite(n) ? n : 0;
};

const norm = (s) => String(s || '').toLowerCase()
  .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/[\u064B-\u0652]/g, '').replace(/[^\p{L}\p{N}]+/gu, '');

const HEADER = /^(اسم|البند|الصنف|name|item|السعر|سعر|price)/i;

/**
 * تحليل قايمة أسعار مستهلكات.
 * بترجع {rows:[{name, price, unit}], errors:[]} — السطر اللي مفيهوش سعر بيتقال عليه.
 */
export function parseConsumablePrices(text) {
  const lines = String(text || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const out = { rows: [], errors: [] };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const cells = line.split(/\t|;|,|\s+-\s+|\s*\|\s*/).map((c) => c.trim()).filter(Boolean);
    if (cells.length >= 2 && HEADER.test(cells[0]) && HEADER.test(cells[cells.length - 1])) continue;
    // آخر رقم في السطر هو السعر (بيدعم 12.5 و 12,5 و ١٢٫٥)
    const m = line.match(/([\d٠-٩][\d٠-٩.,٫]*)\s*(?:ج\.?م|جنيه|EGP|LE)?\s*$/i);
    if (!m) { out.errors.push(`سطر ${i + 1}: مفيش سعر`); continue; }
    const price = num(m[1]);
    if (!(price > 0)) { out.errors.push(`سطر ${i + 1}: السعر مش رقم`); continue; }
    let name = line.slice(0, m.index).replace(/[\t;,\-|]+\s*$/, '').trim();
    // لو الاسم جنبه وحدة («متر», «كيلو») نشيلها من الاسم ونحتفظ بيها
    const um = name.match(/\s+(متر|كيلو|كجم|قطعة|لفة|علبة|عدد)$/);
    const unit = um ? um[1] : '';
    if (um) name = name.slice(0, um.index).trim();
    if (!name) { out.errors.push(`سطر ${i + 1}: مفيش اسم`); continue; }
    out.rows.push({ name, price, unit });
  }
  return out;
}

/**
 * تطبيق الأسعار على مستهلكات الإعدادات: يطابق بالاسم، والجديد يتضاف.
 * بترجع {accessories, added, updated, missing} — مش بتلمس أسعار مش موجودة في الملف.
 */
export function applyConsumablePrices(accessories = {}, rows = []) {
  const next = { ...accessories };
  const byName = new Map(Object.entries(next).map(([k, a]) => [norm(a.name || k), k]));
  let added = 0;
  let updated = 0;
  for (const r of rows) {
    const key = byName.get(norm(r.name));
    if (key) {
      next[key] = { ...next[key], price: r.price };
      updated++;
    } else {
      const id = `acc-${norm(r.name).slice(0, 12) || Date.now().toString(36)}`;
      next[id] = { name: r.name, unit: r.unit || 'قطعة', price: r.price };
      byName.set(norm(r.name), id);
      added++;
    }
  }
  return { accessories: next, added, updated };
}

/** إجمالي بنود مشتريات: كمية × سعر الوحدة، بترجع صفر لو مفيش بنود. */
export function purchaseTotal(items = []) {
  let total = 0;
  for (const it of items) total += (Number(it.qty) || 0) * (Number(it.unitPrice) || 0);
  return Math.round(total * 100) / 100;
}

/** ملخص بنود المشتريات في سطر واحد: «٣ ألواح ألوميتال × ٢ · كاوتش × ٤». */
export function purchaseSummary(items = []) {
  return items.filter((it) => it && (it.name || '').trim())
    .map((it) => `${(it.name || '').trim()}${Number(it.qty) > 0 ? ` × ${Number(it.qty)}` : ''}`)
    .join(' · ');
}
