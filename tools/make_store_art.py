"""Builds Play Store art from emulator captures in store/raw:  python tools/make_store_art.py"""
import math
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'store', 'raw')
OUT = os.path.join(ROOT, 'store')
INK = (75, 40, 14)
IMPACT = 'C:/Windows/Fonts/seguibl.ttf'
BOLD = 'C:/Windows/Fonts/arialbd.ttf'

SHOTS = [
    ('play', 'HARFLERİ YAKALA!', 'Düşen balonlardan kelime kur'),
    ('word', 'KÖPRÜYÜ KUR!', 'Her kelime Mırmır\'a yeni basamak'),
    ('danger', 'SU YÜKSELİYOR!', 'Düşen her harf denizi kabartır'),
    ('ice', 'GÜÇLENDİRİCİLER', 'Güneş, Dondurucu ve Yengeç yardımda'),
    ('shop', 'MIRMIR\'I GİYDİR', 'Şapka, gözlük ve yeni adalar'),
    ('win', '13.000+ KELİME', 'Türkçe sözlük, internetsiz oyna'),
]


def font(path, sz):
    return ImageFont.truetype(path, sz)


def grad(W, H, cols):
    im = Image.new('RGB', (W, H))
    d = ImageDraw.Draw(im)
    for y in range(H):
        t = y / (H - 1) * (len(cols) - 1)
        i = min(int(t), len(cols) - 2)
        f = t - i
        d.line([(0, y), (W, y)], fill=tuple(int(cols[i][k] + (cols[i + 1][k] - cols[i][k]) * f) for k in range(3)))
    return im


def rays(im, cx, cy, n=18, alpha=34):
    W, H = im.size
    r = Image.new('RGBA', (W, H))
    d = ImageDraw.Draw(r)
    for i in range(n):
        a0, a1 = i / n * 2 * math.pi, (i + 0.5) / n * 2 * math.pi
        d.polygon([(cx, cy), (cx + math.cos(a0) * 3000, cy + math.sin(a0) * 3000), (cx + math.cos(a1) * 3000, cy + math.sin(a1) * 3000)], fill=(255, 255, 255, alpha))
    return Image.alpha_composite(im.convert('RGBA'), r)


def outlined(d, xy, text, f, fill, stroke=INK, sw=8, anchor='mm'):
    d.text(xy, text, font=f, fill=fill, stroke_width=sw, stroke_fill=stroke, anchor=anchor)


def phone(shot, h):
    w = int(shot.width * h / shot.height)
    s = shot.resize((w, h), Image.LANCZOS)
    m = Image.new('L', (w, h), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, w, h], radius=42, fill=255)
    out = Image.new('RGBA', (w + 24, h + 24), (0, 0, 0, 0))
    ImageDraw.Draw(out).rounded_rectangle([0, 0, w + 23, h + 23], radius=54, fill=INK + (255,))
    out.paste(s, (12, 12), m)
    return out


def screenshots():
    d = os.path.join(OUT, 'screenshots')
    os.makedirs(d, exist_ok=True)
    W, H = 1080, 1920
    for i, (name, title, sub) in enumerate(SHOTS):
        bg = grad(W, H, [(94, 196, 240), (189, 234, 255), (47, 159, 214)])
        bg = rays(bg, W / 2, 200)
        dr = ImageDraw.Draw(bg)
        outlined(dr, (W / 2, 120), title, font(IMPACT, 104 if len(title) < 16 else 84), (255, 201, 60), sw=9)
        outlined(dr, (W / 2, 232), sub, font(BOLD, 50), (255, 255, 255), sw=6)
        shot = Image.open(os.path.join(RAW, name + '.png')).convert('RGB')
        p = phone(shot, H - 330)
        sh = Image.new('RGBA', bg.size)
        sh.paste((0, 0, 0, 120), (int((W - p.width) / 2) + 12, 312, int((W - p.width) / 2) + p.width + 12, 312 + p.height))
        bg = Image.alpha_composite(bg, sh.filter(ImageFilter.GaussianBlur(18)))
        bg.paste(p, (int((W - p.width) / 2), 300), p)
        bg.convert('RGB').save(os.path.join(d, '%02d_%s.png' % (i + 1, name)))
    print('screenshots written')


def feature():
    W, H = 1024, 500
    bg = Image.open(os.path.join(RAW, 'icon_bg.png')).convert('RGBA')
    bg = bg.resize((1024, 1024), Image.LANCZOS).crop((0, 330, 1024, 830))
    fg = Image.open(os.path.join(RAW, 'icon_fg.png')).convert('RGBA').resize((620, 620), Image.LANCZOS)
    bg.paste(fg, (470, -60), fg)
    d = ImageDraw.Draw(bg)
    outlined(d, (50, 40), 'Pati', font(IMPACT, 140), (255, 255, 255), sw=10, anchor='lt')
    outlined(d, (50, 190), 'Köprüsü', font(IMPACT, 140), (255, 201, 60), sw=10, anchor='lt')
    outlined(d, (56, 410), 'Kelime kur, Mırmır\'ı karşıya geçir!', font(BOLD, 34), (255, 255, 255), sw=6, anchor='lt')
    bg.convert('RGB').save(os.path.join(OUT, 'feature-1024x500.png'))
    print('feature written')


screenshots()
feature()
