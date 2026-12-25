// مراجعة ٣: فحص جداول التخصيم — ممنوع قطعة أطول من الفتحة نفسها.
import * as m from '/workspace/Warsha/deductions.js';

const out = { sanity: null, bad: [], checked: 0, systems: m.DEDUCTIONS.length };
try { out.sanity = m.sanityCheck(); } catch (e) { out.sanity = 'throw: ' + e.message; }

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : null);
for (const d of m.DEDUCTIONS) {
  for (const leaves of [1, 2, 3, 4]) {
    let r;
    try { r = m.quickCut(d.id, leaves, 1000, 1200, 1100); } catch (e) { out.bad.push([d.id, leaves, 'throw', e.message]); continue; }
    if (!r) continue;
    out.checked += 1;
    const rows = Array.isArray(r) ? r : (r.rows || r.pieces || r.cut || r.lines || []);
    for (const row of rows) {
      if (!row || typeof row !== 'object') continue;
      const len = num(row.lengthMm ?? row.len ?? row.length ?? row.cutMm);
      const name = String(row.part || row.name || row.role || row.id || '');
      // أطول بُعد في الفتحة ١٢٠٠ مم — أي قطعة أطول من كده غلط
      if (len != null && len > 1200 + 1) out.bad.push([d.id, leaves, name, len]);
    }
  }
}
console.log(JSON.stringify(out).slice(0, 2000));
