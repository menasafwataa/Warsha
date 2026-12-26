// فترة التقرير على الورق: «من ١ ديسمبر ٢٠٢٦ لـ ٢٦ ديسمبر ٢٠٢٦».
// خانات «من/إلى» في الشاشات inputs، وprintReport بيخفي الـinputs على الورق،
// فورقة تقرير فترة كانت بتطلع من غير ما تقول هي عن أنهي فترة.
import { arDate } from './model.js';

const iso = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : '');

export function docPeriod(from, to) {
  const f = iso(from);
  const t = iso(to);
  if (f && t && f === t) return arDate(f);
  if (f && t) return `من ${arDate(f)} لـ ${arDate(t)}`;
  if (f) return `من ${arDate(f)}`;
  if (t) return `لـ ${arDate(t)}`;
  return '';
}
