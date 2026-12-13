// مساعد تصميم المطبخ: ويزارد خطوة بخطوة. كل خطوة سؤال أو اتنين،
// والرسم بيتحدّث قدام المستخدم، ويقدر يرجع لأي خطوة.
// الإجابات بتتخزن في أمر الشغل نفسه تحت design.kitchenPlan.

const num = (v) => {
  const n = typeof v === 'string' ? Number(v.trim()) : v;
  return Number.isFinite(n) ? n : 0;
};

export const LOWER_TYPES = [
  { key: 'door', name: 'وحدة بضلف', kind: 'door', widthCm: 60, heightCm: 85, tier: 'base' },
  { key: 'drawers', name: 'أدراج', kind: 'drawers', widthCm: 60, heightCm: 85, tier: 'base' },
  { key: 'sink', name: 'حوض', kind: 'sink', widthCm: 80, heightCm: 85, tier: 'base' },
  { key: 'hob', name: 'بوتاجاز', kind: 'hob', widthCm: 60, heightCm: 85, tier: 'base' },
  { key: 'washer', name: 'غسالة', kind: 'washer', widthCm: 60, heightCm: 85, tier: 'base' },
  { key: 'corner', name: 'وحدة زاوية', kind: 'corner', widthCm: 90, heightCm: 85, tier: 'base' }
];

export const UPPER_TYPES = [
  { key: 'wall', name: 'معلقة بضلف', kind: 'door', widthCm: 60, heightCm: 70, tier: 'wall_low' },
  { key: 'rack', name: 'مطبقية', kind: 'rack', widthCm: 60, heightCm: 70, tier: 'wall_low' },
  { key: 'hood', name: 'شفاط', kind: 'hood', widthCm: 60, heightCm: 70, tier: 'wall_low' }
];

export const TALL_TYPES = [
  { key: 'fridge', name: 'ثلاجة', kind: 'fridge', widthCm: 70, heightCm: 180, tier: 'tall' },
  { key: 'cupboard', name: 'دولاب', kind: 'cupboard', widthCm: 60, heightCm: 200, tier: 'tall' },
  { key: 'oven', name: 'فرن مبني', kind: 'oven', widthCm: 60, heightCm: 200, tier: 'tall' }
];

export const defaultPlan = (room = {}) => ({
  room: { widthCm: num(room.widthCm) || 400, depthCm: num(room.depthCm) || 350, heightCm: num(room.heightCm) || 300 },
  sides: 1,
  tiers: 2,
  gapCm: 15,
  topTiers: 1,
  walls: [
    { lengthCm: num(room.widthCm) || 400, heightCm: num(room.heightCm) || 300 },
    { lengthCm: num(room.depthCm) || 350, heightCm: num(room.heightCm) || 300 },
    { lengthCm: num(room.widthCm) || 400, heightCm: num(room.heightCm) || 300 },
    { lengthCm: num(room.depthCm) || 350, heightCm: num(room.heightCm) || 300 }
  ],
  lower: [],
  upper: [],
  tall: []
});

const typeOf = (list, key) => list.find((t) => t.key === key) || list[0];

/** بيحوّل إجابات الويزارد لوحدات أمر شغل، موزّعة على الجوانب بالترتيب. */
export function unitsFromPlan(plan) {
  const p = plan || defaultPlan();
  const sides = Math.max(1, Math.min(4, num(p.sides) || 1));
  const out = [];
  const used = [];
  for (let i = 0; i < sides; i++) used.push(0);
  const placeOn = (entry, type) => {
    // أول جنب لسه فيه مساحة
    let side = 0;
    for (let i = 0; i < sides; i++) {
      const len = num((p.walls[i] || {}).lengthCm) || 400;
      if (used[i] + type.widthCm <= len + 0.01) { side = i; break; }
      side = i;
    }
    used[side] += type.widthCm;
    return {
      id: `wz_${entry.id || Math.random().toString(36).slice(2, 8)}`,
      system: 'kitchen',
      kind: type.kind,
      tier: type.tier,
      widthCm: type.widthCm,
      heightCm: type.heightCm,
      wall: side + 1,
      leaves: type.tier === 'base' || type.tier === 'tall' ? 2 : 2,
      drawers: type.kind === 'drawers' ? 3 : 0,
      color: '',
      opensFrom: 'right'
    };
  };
  for (const e of p.lower || []) out.push(placeOn(e, typeOf(LOWER_TYPES, e.key)));
  for (const e of p.upper || []) out.push(placeOn(e, typeOf(UPPER_TYPES, e.key)));
  for (const e of p.tall || []) out.push(placeOn(e, typeOf(TALL_TYPES, e.key)));
  return out;
}

const STEP_TITLES = [
  'مقاس الغرفة',
  'عدد جوانب المطبخ',
  'عدد الأدوار والمسافة بينها',
  'الجزء العلوي',
  'طول وارتفاع كل حيطة',
  'الوحدات السفلية',
  'الوحدات العلوية',
  'الدواليب'
];

/**
 * الويزارد: بيفتح فوق الشاشة، وكل خطوة بتحدّث الرسم.
 * opts: { order, room, plan, onPreview(plan), onFinish(plan, units), onClose() }
 */
export function openWizard({ plan, onPreview, onFinish, onClose }) {
  const state = { step: 0, plan: JSON.parse(JSON.stringify(plan || defaultPlan())) };
  const p = state.plan;
  if (!p.walls || p.walls.length < 4) p.walls = defaultPlan(p.room).walls;
  if (!p.lower) p.lower = [];
  if (!p.upper) p.upper = [];
  if (!p.tall) p.tall = [];

  const back = document.createElement('div');
  back.style.cssText = 'position:fixed;inset:0;background:rgba(10,30,30,.45);z-index:60;display:flex;align-items:flex-end;justify-content:center';
  const sheet = document.createElement('div');
  sheet.style.cssText = 'background:#fff;width:100%;max-width:520px;max-height:88vh;overflow:auto;border-radius:16px 16px 0 0;padding:14px 14px 18px;direction:rtl';
  back.appendChild(sheet);
  document.body.appendChild(back);
  back.addEventListener('click', (ev) => { if (ev.target === back) close(); });
  const close = () => { back.remove(); if (onClose) onClose(); };

  const row = (label, input) => `<div style="flex:1;min-width:120px"><label style="display:block;font-size:12px;color:#5b6b6b;margin-bottom:4px">${label}</label>${input}</div>`;
  const inputNum = (id, value, step = 1) => `<input id="${id}" type="number" inputmode="decimal" step="${step}" value="${value}" style="width:100%;min-height:44px;border:1px solid #cfd8d4;border-radius:10px;padding:8px;font-size:15px">`;
  const btn = (id, text, primary) => `<button id="${id}" class="btn${primary ? ' primary' : ''}" style="flex:1;min-height:46px">${text}</button>`;

  function unitEditor(listKey, types, title) {
    const list = p[listKey] || (p[listKey] = []);
    return `<div>
      <p style="font-size:13px;color:#5b6b6b;margin:0 0 8px">${title}</p>
      ${list.map((e, i) => `<div style="display:flex;gap:6px;align-items:center;margin-bottom:8px">
        <select data-unit="${listKey}" data-i="${i}" data-f="key" style="flex:1;min-height:44px;border:1px solid #cfd8d4;border-radius:10px;padding:6px">
          ${types.map((t) => `<option value="${t.key}"${t.key === e.key ? ' selected' : ''}>${t.name}</option>`).join('')}
        </select>
        <input data-unit="${listKey}" data-i="${i}" data-f="widthCm" type="number" inputmode="decimal" value="${e.widthCm}" style="width:82px;min-height:44px;border:1px solid #cfd8d4;border-radius:10px;padding:6px;text-align:center">
        <span style="font-size:12px;color:#5b6b6b">×</span>
        <input data-unit="${listKey}" data-i="${i}" data-f="heightCm" type="number" inputmode="decimal" value="${e.heightCm}" style="width:82px;min-height:44px;border:1px solid #cfd8d4;border-radius:10px;padding:6px;text-align:center">
        <button data-del="${listKey}" data-i="${i}" style="border:none;background:#fbeaea;color:#9b1c1c;border-radius:10px;width:38px;height:44px;font-size:16px">×</button>
      </div>`).join('')}
      <button id="addUnit" class="btn" style="width:100%;min-height:44px">+ زوّد وحدة</button>
    </div>`;
  }

  function body() {
    const s = state.step;
    if (s === 0) {
      return `<div style="display:flex;gap:8px;flex-wrap:wrap">
        ${row('الطول سم', inputNum('wCm', p.room.widthCm))}
        ${row('العرض سم', inputNum('dCm', p.room.depthCm))}
        ${row('الارتفاع سم', inputNum('hCm', p.room.heightCm))}
      </div>`;
    }
    if (s === 1) {
      return `<p style="font-size:13px;color:#5b6b6b;margin:0 0 8px">المطبخ على كام حيطة؟</p>
        <div style="display:flex;gap:8px">${[1, 2, 3, 4].map((n) => `<button data-sides="${n}" class="btn" aria-pressed="${num(p.sides) === n}" style="flex:1;min-height:52px;font-size:18px">${n}</button>`).join('')}</div>`;
    }
    if (s === 2) {
      return `<div style="display:flex;gap:8px;flex-wrap:wrap">
        ${row('عدد الأدوار', inputNum('tiers', p.tiers))}
        ${row('المسافة بين الدور واللي بعده سم', inputNum('gapCm', p.gapCm))}
      </div>`;
    }
    if (s === 3) {
      return `<p style="font-size:13px;color:#5b6b6b;margin:0 0 8px">الجزء العلوي (المعلّق) كام دور؟</p>
        <div style="display:flex;gap:8px">${[1, 2].map((n) => `<button data-top="${n}" class="btn" aria-pressed="${num(p.topTiers) === n}" style="flex:1;min-height:52px;font-size:16px">${n === 1 ? 'دور واحد' : 'دورين'}</button>`).join('')}</div>`;
    }
    if (s === 4) {
      const n = Math.max(1, Math.min(4, num(p.sides) || 1));
      const names = ['الشمال', 'الشرق', 'الجنوب', 'الغرب'];
      return `<p style="font-size:13px;color:#5b6b6b;margin:0 0 8px">طول وارتفاع كل حيطة</p>
        ${Array.from({ length: n }).map((_, i) => `<div style="display:flex;gap:8px;margin-bottom:8px;align-items:flex-end">
          <div style="flex:0 0 62px;font-size:13px;padding-bottom:12px">${names[i]}</div>
          ${row('الطول سم', `<input data-wall="${i}" data-f="lengthCm" type="number" inputmode="decimal" value="${num((p.walls[i] || {}).lengthCm) || 400}" style="width:100%;min-height:44px;border:1px solid #cfd8d4;border-radius:10px;padding:8px;font-size:15px">`)}
          ${row('الارتفاع سم', `<input data-wall="${i}" data-f="heightCm" type="number" inputmode="decimal" value="${num((p.walls[i] || {}).heightCm) || 300}" style="width:100%;min-height:44px;border:1px solid #cfd8d4;border-radius:10px;padding:8px;font-size:15px">`)}
        </div>`).join('')}`;
    }
    if (s === 5) return unitEditor('lower', LOWER_TYPES, 'الوحدات الأرضية — النوع والمقاس');
    if (s === 6) return unitEditor('upper', UPPER_TYPES, 'الوحدات العلوية — النوع والمقاس');
    return unitEditor('tall', TALL_TYPES, 'الدواليب — النوع والمقاس');
  }

  function paint() {
    sheet.innerHTML = `
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
        <b style="font-size:15px">${STEP_TITLES[state.step]}</b>
        <span style="margin-inline-start:auto;font-size:12px;color:#5b6b6b">خطوة ${state.step + 1} من ${STEP_TITLES.length}</span>
        <button id="wzClose" style="border:none;background:#eef2f0;border-radius:10px;width:34px;height:34px;font-size:16px">×</button>
      </div>
      <div style="height:4px;background:#eef2f0;border-radius:99px;margin-bottom:12px"><div style="height:4px;width:${Math.round(((state.step + 1) / STEP_TITLES.length) * 100)}%;background:#0f3d3e;border-radius:99px"></div></div>
      <div id="wzBody">${body()}</div>
      <div style="display:flex;gap:8px;margin-top:14px">
        ${state.step > 0 ? btn('wzPrev', 'رجوع', false) : ''}
        ${state.step < STEP_TITLES.length - 1 ? btn('wzNext', 'التالي', true) : btn('wzDone', 'اعمل التصميم', true)}
      </div>`;
    wire();
  }

  function readFields() {
    const w = sheet.querySelector('#wCm'), d = sheet.querySelector('#dCm'), h = sheet.querySelector('#hCm');
    if (w) p.room.widthCm = num(w.value) || p.room.widthCm;
    if (d) p.room.depthCm = num(d.value) || p.room.depthCm;
    if (h) p.room.heightCm = num(h.value) || p.room.heightCm;
    const tiers = sheet.querySelector('#tiers'), gap = sheet.querySelector('#gapCm');
    if (tiers) p.tiers = Math.max(1, Math.min(4, num(tiers.value) || p.tiers));
    if (gap) p.gapCm = Math.max(0, num(gap.value));
    sheet.querySelectorAll('[data-wall]').forEach((el) => {
      const i = Number(el.dataset.wall);
      p.walls[i] = p.walls[i] || {};
      p.walls[i][el.dataset.f] = num(el.value) || p.walls[i][el.dataset.f] || 0;
    });
    sheet.querySelectorAll('[data-unit]').forEach((el) => {
      const list = p[el.dataset.unit];
      const it = list && list[Number(el.dataset.i)];
      if (!it) return;
      if (el.dataset.f === 'key') {
        const types = el.dataset.unit === 'lower' ? LOWER_TYPES : el.dataset.unit === 'upper' ? UPPER_TYPES : TALL_TYPES;
        const t = types.find((x) => x.key === el.value) || types[0];
        it.key = t.key; it.widthCm = t.widthCm; it.heightCm = t.heightCm;
      } else {
        it[el.dataset.f] = Math.max(10, num(el.value) || it[el.dataset.f]);
      }
    });
  }

  function preview() {
    readFields();
    if (onPreview) onPreview(JSON.parse(JSON.stringify(p)));
  }

  function wire() {
    const q = (id) => sheet.querySelector(id);
    if (q('#wzClose')) q('#wzClose').onclick = close;
    if (q('#wzPrev')) q('#wzPrev').onclick = () => { preview(); state.step = Math.max(0, state.step - 1); paint(); };
    if (q('#wzNext')) q('#wzNext').onclick = () => { preview(); state.step = Math.min(STEP_TITLES.length - 1, state.step + 1); paint(); };
    if (q('#wzDone')) q('#wzDone').onclick = () => { preview(); back.remove(); if (onFinish) onFinish(JSON.parse(JSON.stringify(p))); };
    sheet.querySelectorAll('[data-sides]').forEach((el) => { el.onclick = () => { p.sides = Number(el.dataset.sides); preview(); paint(); }; });
    sheet.querySelectorAll('[data-top]').forEach((el) => { el.onclick = () => { p.topTiers = Number(el.dataset.top); preview(); paint(); }; });
    sheet.querySelectorAll('[data-unit]').forEach((el) => { el.onchange = () => { preview(); paint(); }; });
    sheet.querySelectorAll('[data-wall]').forEach((el) => { el.onchange = preview; });
    const add = q('#addUnit');
    if (add) {
      add.onclick = () => {
        const key = state.step === 5 ? 'lower' : state.step === 6 ? 'upper' : 'tall';
        const types = key === 'lower' ? LOWER_TYPES : key === 'upper' ? UPPER_TYPES : TALL_TYPES;
        const t = types[0];
        p[key] = p[key] || [];
        p[key].push({ id: Math.random().toString(36).slice(2, 7), key: t.key, widthCm: t.widthCm, heightCm: t.heightCm });
        preview();
        paint();
      };
    }
    sheet.querySelectorAll('[data-del]').forEach((el) => {
      el.onclick = () => {
        const list = p[el.dataset.del];
        list.splice(Number(el.dataset.i), 1);
        preview();
        paint();
      };
    });
  }

  paint();
  return { close, get plan() { return state.plan; } };
}
