// اختيارات الورشة فقط. مفيش منتجات أو أسعار افتراضية جديدة.
export const INTEGRATED_HANDLE = 'profile';
const mapKey = { panel: 'panels', handle: 'handles', profile: 'profileFinishes', cladding: 'claddingFinishes' };
export function designParts(settings = {}, type) {
  const list = settings.kitchen?.[mapKey[type]];
  return Array.isArray(list) ? list.filter(p => p && p.id && p.name) : [];
}
export function selectedPart(settings, type, id) {
  return designParts(settings, type).find(p => p.id === id) || null;
}
export const isLegacyHandle = key => /^مقبض(?:\s|$)/.test(String(key || '').trim());
export function handleAccessories(rows, choice) {
  if (!choice) return rows;
  return rows.filter(row => !isLegacyHandle(row.key) && !String(row.key || '').startsWith('design-handle:'));
}
export function partPrice(value) {
  return value != null && value !== '' && Number.isFinite(Number(value)) && Number(value) >= 0 ? Number(value) : null;
}

// أجهزة المطبخ دي مكان محجوز في التصميم، مش تصنيع أو بيع جهاز.
export const isApplianceGap = u => !!u && (u.applianceGap === true || (u.system === 'kitchen' && ['hood','hood_grease','hood_regular','hob','fridge','washer','microwave','oven','dishwasher'].includes(u.kind)));
export const isGreaseHood = u => u?.kind === 'hood_grease' || u?.kind === 'hood';
export const GAP_NAMES = { hood: 'مكان شفاط دهون', hood_grease: 'مكان شفاط دهون', hood_regular: 'مكان شفاط عادي', hob: 'مكان البوتاجاز', fridge: 'مكان الثلاجة', washer: 'مكان الغسالة', microwave: 'مكان المايكروويف', oven: 'مكان الفرن', dishwasher: 'مكان غسالة الأطباق' };

export function catalogueParts(data, type) {
  const l = data.lists;
  const row = (brand, code, name, source, extra={}) => ({ brand, code: code || '', name, source: source || '', ...extra });
  if (type === 'profile') {
    const p=l.profileFinishes;
    return p.ralEgyptShortlist.map(c => row('NewMix Egypt',c.code,c.nameAr,c.source))
      .concat(p.brands.flatMap(b => (Array.isArray(b.anodising) ? b.anodising : []).map(n=>row(b.brand,'','أنودة: '+n,b.source))));
  }
  if (type === 'panel') {
    const p=l.panels, d=p.pvcDoors;
    return p.materials.map(m=>row('','',m.nameAr,'',{unverified:true,note:m.detailAr}))
      .concat(d.families.flatMap(f=>f.codes.map(c=>row(d.brand,c.code,c.name,d.source,{family:f.familyAr}))));
  }
  if (type === 'cladding') {
    const {megabond:m,wellbond:w}=l.cladding;
    return [...m.metallic,...m.solid,...m.anodisedWoodMarble].map(c=>row('Megabond',c.code,c.name,m.source))
      .concat(w.colours.map(c=>row('Wellbond',c.code,c.name,w.source,{unverified:['wb-1007','wb-1084'].includes(c.code),note:['wb-1007','wb-1084'].includes(c.code)?w.caveatAr:''})));
  }
  return l.handles.types.map(h=>row(h.code === '513-00000' ? 'Winform' : '',h.code,h.nameAr,'',{unverified:!h.code,note:h.detailAr,integrated:h.nameAr==='مقبض من القطاع نفسه'}));
}
