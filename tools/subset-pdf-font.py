# يبني fonts/pdf-text.ttf: مجموعة فرعية من DejaVu Sans فيها الحروف اللي المستندات بتستخدمها.
# ليه: الخط بيتضمّن في كل ملف PDF، فكل كيلو فيه بيتكرر مع كل فاتورة بتتبعت على واتساب.
# التشغيل: python3 tools/subset-pdf-font.py   (محتاج: pip install fonttools)
import os
from fontTools import subset

SRC = 'fonts/DejaVuSans.ttf'      # الأصل (بيتنزّل من https://dejavu-fonts.github.io/)
OUT = 'fonts/pdf-text.ttf'

chars = set(range(0x20, 0x7f))            # لاتيني وأرقام وعلامات
chars |= set(range(0x0600, 0x0700))       # العربي كله
chars |= {0xd7, 0x2212, 0x2013, 0x2014, 0xa0, 0xab, 0xbb, 0xf7, 0xb0,
          0x2022, 0x2026, 0x200e, 0x200f, 0x61c, 0x20ac, 0xa3}
text = ''.join(chr(c) for c in sorted(chars) if c not in (0x200e, 0x200f, 0x61c))

opts = subset.Options()
opts.layout_features = ['*']
opts.name_IDs = ['*']
opts.notdef_outline = True
opts.recalc_bounds = True
opts.drop_tables += ['DSIG']
font = subset.load_font(SRC, opts)
sub = subset.Subsetter(options=opts)
sub.populate(text=text)
sub.subset(font)
subset.save_font(font, OUT, opts)
print(OUT, os.path.getsize(OUT), 'bytes')
