// رسومات الرئيسية: SVG مرسومة بالكود — مش صور من النت ولا من أي تطبيق تاني.
// كل رسمة بأسلوب 3D مبسّط: وش + جانب + ظل، وبألوان الورشة.

const G = (id, c1, c2) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`;

const frame = (inner, w = 120, h = 84) =>
  `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style="display:block">${inner}</svg>`;

export const HOME_ART = {
  // مطبخ: وحدات سفلية وعلوية + رخامة
  kitchen: () => frame(`
    <defs>${G('k1', '#f4efe4', '#ddd3c0')}${G('k2', '#c9b98f', '#a8946a')}</defs>
    <rect width="120" height="84" fill="#f7f4ec"/>
    <rect x="8" y="46" width="104" height="30" fill="url(#k1)" stroke="#b9ae97"/>
    <rect x="8" y="42" width="104" height="5" fill="url(#k2)"/>
    <rect x="14" y="50" width="20" height="22" fill="#efe8da" stroke="#c3b9a4"/>
    <rect x="38" y="50" width="20" height="22" fill="#efe8da" stroke="#c3b9a4"/>
    <rect x="62" y="50" width="20" height="22" fill="#efe8da" stroke="#c3b9a4"/>
    <rect x="86" y="50" width="20" height="22" fill="#efe8da" stroke="#c3b9a4"/>
    <rect x="14" y="14" width="20" height="24" fill="#efe8da" stroke="#c3b9a4"/>
    <rect x="38" y="14" width="20" height="24" fill="#efe8da" stroke="#c3b9a4"/>
    <rect x="62" y="14" width="20" height="24" fill="#efe8da" stroke="#c3b9a4"/>
    <rect x="86" y="14" width="20" height="24" fill="#efe8da" stroke="#c3b9a4"/>
    <circle cx="30" cy="61" r="1.6" fill="#8b8371"/><circle cx="54" cy="61" r="1.6" fill="#8b8371"/>
    <circle cx="78" cy="61" r="1.6" fill="#8b8371"/><circle cx="102" cy="61" r="1.6" fill="#8b8371"/>`),

  // شباك سحّاب بضلفتين
  window: () => frame(`
    <defs>${G('w1', '#eaf4fb', '#c9e2f2')}</defs>
    <rect width="120" height="84" fill="#f7f4ec"/>
    <rect x="16" y="14" width="88" height="58" fill="url(#w1)" stroke="#7e8b96" stroke-width="2"/>
    <line x1="60" y1="14" x2="60" y2="72" stroke="#7e8b96" stroke-width="2"/>
    <line x1="34" y1="14" x2="34" y2="72" stroke="#b8c6d1"/>
    <line x1="86" y1="14" x2="86" y2="72" stroke="#b8c6d1"/>
    <rect x="52" y="40" width="4" height="12" rx="2" fill="#9aa6b0"/>
    <rect x="64" y="40" width="4" height="12" rx="2" fill="#9aa6b0"/>`),

  // باب مفصلي
  door: () => frame(`
    <defs>${G('d1', '#efe6d6', '#d6c9b0')}</defs>
    <rect width="120" height="84" fill="#f7f4ec"/>
    <rect x="34" y="8" width="52" height="70" fill="url(#d1)" stroke="#b0a48a" stroke-width="2"/>
    <rect x="41" y="15" width="38" height="24" fill="#e6dbc6" stroke="#c3b79c"/>
    <rect x="41" y="45" width="38" height="26" fill="#e6dbc6" stroke="#c3b79c"/>
    <circle cx="79" cy="44" r="2.2" fill="#8b8371"/>`),

  // تند إيطالي
  awning: () => frame(`
    <defs>${G('a1', '#c0392b', '#9c2b20')}</defs>
    <rect width="120" height="84" fill="#f7f4ec"/>
    <path d="M10 22 H110 L100 52 H20 Z" fill="url(#a1)"/>
    <path d="M30 22 L24 52 M50 22 L47 52 M70 22 L70 52 M90 22 L93 52" stroke="#f3e9d2" stroke-width="5" opacity="0.85"/>
    <rect x="18" y="52" width="4" height="24" fill="#a8946a"/><rect x="98" y="52" width="4" height="24" fill="#a8946a"/>`),

  // سلك بليسيه
  pleat: () => frame(`
    <rect width="120" height="84" fill="#f7f4ec"/>
    <rect x="24" y="10" width="72" height="64" fill="#fff" stroke="#b9ae97" stroke-width="2"/>
    ${Array.from({ length: 9 }, (_, i) => `<line x1="${26 + i * 8}" y1="12" x2="${26 + i * 8}" y2="72" stroke="#2f6f6b" stroke-width="1.6" opacity="0.5"/>`).join('')}
    <rect x="24" y="72" width="72" height="4" fill="#2f6f6b"/>`),

  // شيش حصيرة
  shutter: () => frame(`
    <defs>${G('s1', '#d9dee3', '#aeb7bf')}</defs>
    <rect width="120" height="84" fill="#f7f4ec"/>
    <rect x="22" y="8" width="76" height="70" fill="url(#s1)" stroke="#8b959e" stroke-width="2"/>
    ${Array.from({ length: 11 }, (_, i) => `<line x1="22" y1="${14 + i * 6}" x2="98" y2="${14 + i * 6}" stroke="#9aa4ad" stroke-width="1.4"/>`).join('')}
    <rect x="22" y="78" width="76" height="4" rx="2" fill="#6f7880"/>`),

  // زوايا وأضلاع
  angles: () => frame(`
    <rect width="120" height="84" fill="#f7f4ec"/>
    <path d="M18 70 H104" stroke="#6f7880" stroke-width="3"/>
    <path d="M18 70 L88 14" stroke="#2f6f6b" stroke-width="3"/>
    <path d="M40 70 A22 22 0 0 0 33 56" fill="none" stroke="#c0392b" stroke-width="2"/>
    <text x="46" y="66" font-size="10" fill="#c0392b">45°</text>`),

  // تقسيم الألواح
  sheets: () => frame(`
    <defs>${G('sh1', '#f6f2e6', '#e3dbc6')}</defs>
    <rect width="120" height="84" fill="#f7f4ec"/>
    <rect x="10" y="12" width="100" height="60" fill="url(#sh1)" stroke="#b9ae97" stroke-width="2"/>
    <rect x="14" y="16" width="44" height="26" fill="#cfe0d8" stroke="#8fae9f"/>
    <rect x="62" y="16" width="30" height="26" fill="#e8d3c0" stroke="#c2a68c"/>
    <rect x="14" y="46" width="26" height="22" fill="#dcd0e6" stroke="#a89bbd"/>
    <rect x="44" y="46" width="34" height="22" fill="#f2e2a8" stroke="#c9b263"/>
    <rect x="82" y="46" width="24" height="22" fill="#cfe0d8" stroke="#8fae9f"/>`),

  // 3D
  cube: () => frame(`
    <defs>${G('c1', '#e9f0f6', '#c3d2de')}</defs>
    <rect width="120" height="84" fill="#f7f4ec"/>
    <path d="M60 12 L104 34 L104 60 L60 82 L16 60 L16 34 Z" fill="url(#c1)" stroke="#8b959e" stroke-width="1.5"/>
    <path d="M60 12 L60 82 M16 34 L60 56 L104 34" fill="none" stroke="#8b959e" stroke-width="1.2" opacity="0.8"/>`)
};
