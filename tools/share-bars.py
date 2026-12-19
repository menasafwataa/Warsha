import io
base = '/workspace/Warsha/'

# ---------- 1) ضم الأجزاء اللي ليها نفس القطاع على عود واحد ----------
p = base + 'nesting.js'
s = io.open(p, encoding='utf-8').read()
a = """  const groups = new Map();
  for (const it of items) {
    const psId = it.profileSystem.id;
    for (const p of it.pieces) {
      // مفتاح التقطيع: القطاع + الجزء + اللون. كل جزء بروفايل فيزيائي مختلف
      // (كود ووزن/متر وعود لوحده)، فمينفعش يتقص مع جزء تاني.
      const key = `${psId}|${p.role}|${it.color || ''}`;
      if (!groups.has(key)) groups.set(key, { profileSystemId: psId, role: p.role, color: it.color || '', pieces: [] });
      const g = groups.get(key);
      g.pieces.push({
        lengthMm: p.cutMm != null ? p.cutMm : p.lengthMm, count: p.count,
        angleDeg: p.angle, angleStartDeg: p.angleStart, angleEndDeg: p.angleEnd,
        netMm: p.lengthMm, role: p.role, label: it.name || ''
      });
    }
  }"""
assert a in s
b = """  const groups = new Map();
  for (const it of items) {
    const psId = it.profileSystem.id;
    for (const p of it.pieces) {
      // مفتاح التقطيع: القطاع + اللون. أجزاء نفس القطاع (إطار/درفة/تشابك) بتتقص من
      // نفس العود — الورشة ما بتشتريش عود لكل جزء. القطاع المختلف بكوده بيفضل عود لوحده
      // (المفتاح هو معرّف القطاع نفسه، والكود جزء منه).
      const key = `${psId}|${it.color || ''}`;
      if (!groups.has(key)) groups.set(key, { profileSystemId: psId, role: p.role, color: it.color || '', pieces: [], roleMm: {} });
      const g = groups.get(key);
      const len = p.cutMm != null ? p.cutMm : p.lengthMm;
      const count = Number(p.count) || 1;
      g.roleMm[p.role] = (g.roleMm[p.role] || 0) + len * count;
      g.pieces.push({
        lengthMm: len, count: p.count,
        angleDeg: p.angle, angleStartDeg: p.angleStart, angleEndDeg: p.angleEnd,
        netMm: p.lengthMm, role: p.role, label: it.name || ''
      });
    }
  }"""
s = s.replace(a, b, 1)
a = """    out.push({ profileSystemId: g.profileSystemId, role: g.role, color: g.color, barLengthMm: bar.lengthMm, ...res });"""
assert a in s
b = """    out.push({ profileSystemId: g.profileSystemId, role: g.role, color: g.color, roleMm: g.roleMm, barLengthMm: bar.lengthMm, ...res });"""
s = s.replace(a, b, 1)
io.open(p, 'w', encoding='utf-8').write(s)

# ---------- 2) التكلفة بتتقسم على الأجزاء بوزن كل جزء ----------
p = base + 'cost.js'
s = io.open(p, encoding='utf-8').read()
a = """    const pc = profileCost(ps, n.role, chargeMeters);
    for (const m of pc.missing) missCost(`${ps.name}: ${m}`);

    aluminium += pc.cost || 0;
    profilesCost.push({
      profileSystemId: n.profileSystemId, role: n.role,
      name: `${roleNames[n.role] || n.role} — ${ps.name}`, color: n.color,
      bars: n.barCount, barLengthMm: barLen, meters: r2(meters), kg: pc.kg,
      // meters = الأمتار المشتراة (حركة المخزون)، chargeMeters = اللي اتحمّل على الأمر
      usedMeters: r2(cm.cutMm / 1000), scrapMeters: r2(cm.scrapMm / 1000), chargeMeters: r2(chargeMeters),
      cost: pc.cost == null ? null : r2(pc.cost), basis: pc.basis, wastePct: n.wastePct
    });"""
assert a in s
b = """    // عود واحد فيه أجزاء مختلفة (إطار + درفة): التكلفة بتتقسم على الأجزاء بنسبة
    // أمتار كل جزء × وزنه، لأن كل جزء له وزن/متر. غير كده الجزء الأول كان هياخد
    // وزن التاني والتكلفة تطلع غلط.
    const roles = n.roleMm && Object.keys(n.roleMm).length ? Object.keys(n.roleMm) : [n.role];
    const totalRoleMm = roles.reduce((a, r) => a + (Number(n.roleMm[r]) || 0), 0);
    const parts = roles.map((role) => {
      const share = totalRoleMm > 0 ? (Number(n.roleMm[role]) || 0) / totalRoleMm : 1 / roles.length;
      return { role, meters: chargeMeters * share };
    });
    let groupCost = 0;
    let groupKg = null;
    let groupBasis = null;
    for (const part of parts) {
      const pc = profileCost(ps, part.role, part.meters);
      for (const m of pc.missing) missCost(`${ps.name}: ${m}`);
      groupCost += pc.cost || 0;
      if (pc.kg != null) groupKg = (groupKg || 0) + pc.kg;
      groupBasis = pc.basis;
      profilesCost.push({
        profileSystemId: n.profileSystemId, role: part.role,
        name: `${roleNames[part.role] || part.role} — ${ps.name}`, color: n.color,
        bars: parts.length > 1 ? null : n.barCount, barLengthMm: barLen, meters: r2(meters * (part.meters / (chargeMeters || 1))), kg: pc.kg,
        usedMeters: r2((cm.cutMm / 1000) * (part.meters / (chargeMeters || 1))),
        scrapMeters: r2((cm.scrapMm / 1000) * (part.meters / (chargeMeters || 1))),
        chargeMeters: r2(part.meters),
        cost: pc.cost == null ? null : r2(pc.cost), basis: pc.basis, wastePct: n.wastePct
      });
    }
    aluminium += groupCost;"""
s = s.replace(a, b, 1)
io.open(p, 'w', encoding='utf-8').write(s)
print('ok')
