#!/usr/bin/env python3
"""کارت اشتراک‌گذاری (1200x630) برای خبرهای REPO_POSTS در _worker.js.
اجرا از ریشهٔ مخزن:  python3 tools/make_cards.py
فقط خبرهایی که هنوز فیلد card ندارند ساخته می‌شوند؛ متن خبرها دست نمی‌خورد.
نیاز: pip install pillow brotli fonttools"""
import io, json, os, re
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont, features

assert features.check("raqm"), "Pillow بدون raqm حروف فارسی را جدا می‌نویسد"
W, H, PAD = 1200, 630, 64
OUT = "assets/cards"

def font(name, size):
    f = TTFont(f"assets/fonts/Vazirmatn-{name}.woff2"); f.flavor = None
    b = io.BytesIO(); f.save(b); b.seek(0)
    return ImageFont.truetype(b, size, layout_engine=ImageFont.Layout.RAQM)

def width(d, s, f): return d.textlength(s, font=f, direction="rtl", language="fa")

def wrap(d, s, f, maxw):
    lines, cur = [], ""
    for w in s.split():
        t = (cur + " " + w).strip()
        if width(d, t, f) <= maxw: cur = t
        else: lines.append(cur); cur = w
    return lines + [cur]

def card(title, label, path):
    im = Image.new("RGB", (W, H), "#0D1117"); d = ImageDraw.Draw(im)
    d.rectangle([W - 14, 0, W, H], fill="#FF2D4A")
    logo = Image.open("assets/icon-512.png").convert("RGB").resize((92, 92))
    mask = Image.new("L", (92, 92), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, 91, 91], 20, fill=255)
    im.paste(logo, (W - PAD - 92, 48), mask)
    right = W - PAD
    d.text((right - 112, 94), "پالس ایران ۲۴", font=font("Black", 38), fill="#fff", anchor="rm", direction="rtl", language="fa")
    f = font("Bold", 28); lw = width(d, label, f)
    d.rounded_rectangle([PAD, 66, PAD + lw + 44, 122], 28, fill="#FF2D4A")
    d.text((PAD + 22 + lw, 94), label, font=f, fill="#fff", anchor="rm", direction="rtl", language="fa")
    for size in range(68, 39, -2):
        f = font("Black", size); lines = wrap(d, title, f, W - 2 * PAD)
        if len(lines) <= 4 and len(lines) * size * 1.6 <= 350: break
    lh = int(size * 1.6); y = 345 - (len(lines) - 1) * lh / 2
    for ln in lines:
        d.text((right, y), ln, font=f, fill="#fff", anchor="rm", direction="rtl", language="fa"); y += lh
    b = 570
    d.line([(PAD + 330, b), (700, b), (722, b - 26), (748, b + 28), (772, b - 14), (788, b), (right, b)], fill="#FF2D4A", width=4, joint="curve")
    d.text((PAD, b), "pulseiran24.com", font=font("Bold", 32), fill="#D5DEF2", anchor="lm")
    im.save(path, quality=86, optimize=True)

os.makedirs(OUT, exist_ok=True)
src = open("_worker.js", encoding="utf-8").read()
start = src.index("const REPO_POSTS = ") + len("const REPO_POSTS = ")
posts, n = json.JSONDecoder().raw_decode(src[start:])
made = 0
for p in posts:
    if p.get("card"): continue
    pid = p["link"].rsplit("/", 1)[1]
    title = p["text"].split("\n", 1)[0]
    label = "راستی‌آزمایی" if title.startswith("امروز چه چیزی") else ("ویدیو" if p.get("embed") else "خبر")
    p["card"] = f"/{OUT}/{pid}.jpg"
    card(title, label, f"{OUT}/{pid}.jpg"); made += 1
if not os.path.exists(f"{OUT}/iran-war.jpg"):
    card("حملات آمریکا و اسرائیل به ایران؛ آخرین خبرهای راستی‌آزمایی‌شده", "پوشش ویژه", f"{OUT}/iran-war.jpg")
if made:
    open("_worker.js", "w", encoding="utf-8").write(src[:start] + json.dumps(posts, ensure_ascii=False, indent=2) + src[start + n:])
print("cards:", made, "total:", len(posts))
