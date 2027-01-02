"""Pulse Iran 24 — ماهواره‌های چرخان دور زمین روی لوگوی متحرک (۱ نوامبر ۲۰۲۶).
banner_sobh_template.logo_frames را بدون تغییر فایل اصلی، با لایهٔ ماهواره‌ها می‌پوشاند.
Usage: import logo_sat; logo_sat.apply()
"""
import math
from PIL import Image, ImageDraw
import banner_sobh_template as T

# (semi-major, semi-minor as fraction of radius, tilt deg, period s, phase, direction)
ORBITS = [(0.86, 0.30, -18, 6.0, 0.00, 1), (0.80, 0.24, 24, 3.0, 0.45, -1), (0.92, 0.38, 62, 6.0, 0.70, 1)]
SS = 3


def _sat(d, x, y, sc, ang, a, n):
    w, h, pw = 7 * sc, 5 * sc, 12 * sc
    ca, sa = math.cos(ang), math.sin(ang)
    def poly(pts): return [(x + px * ca - py * sa, y + px * sa + py * ca) for px, py in pts]
    for side in (-1, 1):
        x0 = side * (w / 2 + 2 * sc); x1 = side * (w / 2 + 2 * sc + pw)
        d.polygon(poly([(x0, -h * .55), (x1, -h * .55), (x1, h * .55), (x0, h * .55)]), fill=(70, 110, 170, a), outline=(200, 220, 255, a))
        d.line(poly([(side * w / 2, 0), (x0, 0)]), fill=(220, 220, 220, a), width=max(1, int(sc)))
    d.polygon(poly([(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]), fill=(235, 235, 240, a))
    if n % 20 < 10:
        r = 1.6 * sc; d.ellipse((x - r, y - r, x + r, y + r), fill=(255, 40, 60, a))


def overlay(frames):
    s = frames[0].width; R = s / 2; out = []
    for n, fr in enumerate(frames):
        t = n / 30.0
        L = Image.new("RGBA", (s * SS, s * SS), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
        c = R * SS
        for (A, B, tilt, per, ph, dr) in ORBITS:
            tr = math.radians(tilt); ct, st = math.cos(tr), math.sin(tr)
            pts = []
            for k in range(73):
                th = 2 * math.pi * k / 72
                ex, ey = A * R * SS * math.cos(th), B * R * SS * math.sin(th)
                pts.append((c + ex * ct - ey * st, c + ex * st + ey * ct))
            d.line(pts, fill=(255, 255, 255, 45), width=SS)
            th = 2 * math.pi * (dr * t / per + ph)
            ex, ey = A * R * SS * math.cos(th), B * R * SS * math.sin(th)
            x, y = c + ex * ct - ey * st, c + ex * st + ey * ct
            front = math.sin(th) > 0
            sc = SS * R / 150 * (1.7 if front else 1.1)
            _sat(d, x, y, sc, tr + 0.3 * math.cos(th), 255 if front else 120, n)
        L = L.resize((s, s), Image.LANCZOS)
        f2 = fr.convert("RGBA"); f2.alpha_composite(L); out.append(f2.convert("RGB"))
    return out


def apply():
    if getattr(T, "_sat_applied", False): return
    orig = T.logo_frames
    def patched():
        fr, mask = orig(); return overlay(fr), mask
    T.logo_frames = patched; T._sat_applied = True
