#!/usr/bin/env python3
"""أيقونات وشاشة بداية الورشة من icon-512.png — يتشغل بعد `npx cap add android`.

الاستخدام: python3 android-package/make-icons.py /tmp/warsha-apk
بيولّد mipmap-*/ic_launcher(.png|_round.png|_foreground.png) وdrawable*/splash.png
من نفس شعار الويب، فمفيش أيقونة Capacitor الافتراضية.
"""
import glob, sys
from PIL import Image, ImageDraw

PKG = sys.argv[1] if len(sys.argv) > 1 else '/tmp/warsha-apk'
SRC = 'icon-512.png'
RES = f'{PKG}/android/app/src/main/res'
BRAND = (52, 123, 120, 255)          # نفس خلفية الأيقونة
src = Image.open(SRC).convert('RGBA')

for name, size in {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}.items():
    src.resize((size, size), Image.LANCZOS).save(f'{RES}/mipmap-{name}/ic_launcher.png')
    mask = Image.new('L', (size * 4, size * 4), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, size * 4 - 1, size * 4 - 1), fill=255)
    big = src.resize((size * 4, size * 4), Image.LANCZOS); big.putalpha(mask)
    big.resize((size, size), Image.LANCZOS).save(f'{RES}/mipmap-{name}/ic_launcher_round.png')
    fg = size * 108 // 48
    canvas = Image.new('RGBA', (fg, fg), (0, 0, 0, 0))
    inner = int(fg * 0.66); logo = src.resize((inner, inner), Image.LANCZOS)
    canvas.paste(logo, ((fg - inner) // 2, (fg - inner) // 2), logo)
    canvas.save(f'{RES}/mipmap-{name}/ic_launcher_foreground.png')

# الشعار لوحده (أبيض) لشاشة البداية
glyph = Image.new('RGBA', src.size, (0, 0, 0, 0)); sp, dp = src.load(), glyph.load()
for y in range(src.size[1]):
    for x in range(src.size[0]):
        r, g, b = sp[x, y][:3]
        if (r + g + b) / 3 > 190: dp[x, y] = (255, 255, 255, 255)
for f in glob.glob(f'{RES}/drawable*/splash.png'):
    w, h = Image.open(f).size
    img = Image.new('RGBA', (w, h), BRAND)
    side = int(min(w, h) * 0.30); g = glyph.resize((side, side), Image.LANCZOS)
    img.paste(g, ((w - side) // 2, (h - side) // 2), g)
    img.convert('RGB').save(f)
print('أيقونات وشاشة بداية جاهزة')
