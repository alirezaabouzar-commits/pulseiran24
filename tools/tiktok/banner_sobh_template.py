#!/usr/bin/env python3
"""Pulse Iran 24 — «بنر صبح» FIXED TEMPLATE (locked 27.09.2026, rebuilt 1:1 from the
approved reference video banner_sobh_tiktok.mp4 of 26.09.2026).

DO NOT change layout, colours, fonts, sizes or timing. Only the content JSON changes daily.

Usage:
  python3 banner_sobh_template.py content.json out.mp4 [--frame T out.png]

content.json:
{
  "date": "شنبه ۴ مهر ۱۴۰۵",        (optional — omit to use today's Persian date automatically)
  "ticker": "یک خط خبر فوری",
  "items": [ {"head": "تیتر کوتاه", "ok": true, "src": "الجزیره / رویترز"}, ... exactly 6 ... ]
}
Needs in the working dir: vz/ (Vazirmatn v33.003), logo.mp4 (pulse-map-1.mp4 from Drive).
"""
import json, os, subprocess, sys, tempfile
import numpy as np, qrcode
from PIL import Image, ImageDraw, ImageFont

W, H, FPS, DUR = 1080, 1920, 30, 35.0
RED = (198, 15, 45); AMBER = (213, 149, 18); BLUE = (28, 92, 168); WHITE = (255, 255, 255)
FD = "vz/misc/UI-Farsi-Digits/fonts/ttf/Vazirmatn-UI-FD-{}.ttf"
LT = "vz/fonts/ttf/Vazirmatn-{}.ttf"
KW = dict(direction="rtl", language="fa")

# ---- timing (seconds) ----
INTRO = 2.5; CARD = 5.0; N_ITEMS = 6          # intro 0-2.5, items 2.5-32.5, outro 32.5-35
FADE_IN = 0.47; SLIDE = 30; SLIDE_T = 0.40; FADE_OUT = 0.30
GFADE_IN = 0.30; GFADE_OUT = 0.40
TICKER_SPEED = 85                                   # px/s, moves left -> right
TICKER_GAP = 94                                     # ink gap between repeats

# ---- geometry (px) ----
CARD_BOX = (62, 580, 900, 1180); CARD_R = 22
BAR = (890, 610, 899, 1149)                         # coloured right bar on news cards
PILL = (674, 620, 859, 687)
DIVIDER = (100, 1085, 860, 1086)
HEAD_RIGHT = 860; HEAD_CENTER = 892; HEAD_PITCH = 108; HEAD_MAXW = 760
TICK_BAR = (0, 1216, 1079, 1301); TICK_LABEL = (686, 1226, 899, 1291); TICK_CLIP = 636
BULLET = (660, 1259, 9)
QR_BOX = (62, 1324, 238, 1496); QR_POS = (80, 1340); QR_SIZE = 140
CIRCLE_C = (219.5, 359.5); CIRCLE_OUT = 160; CIRCLE_IN = 150; LOGO_SCALE = 336
UNDERLINE = (750, 490, 899, 495)


def font(w, s, latin=False):
    return ImageFont.truetype((LT if latin else FD).format(w), s, layout_engine=ImageFont.Layout.RAQM)


def ink_box(d, s, f, rtl=True):
    return d.textbbox((0, 0), s, font=f, **(KW if rtl else {}))


def put(d, s, f, fill, top, right=None, left=None, cx=None, rtl=True):
    """Place text so its INK bbox top/right/left/centre lands exactly on the given coords."""
    b = ink_box(d, s, f, rtl)
    y = top - b[1]
    if right is not None: x = right - b[2]
    elif left is not None: x = left - b[0]
    else: x = cx - (b[0] + b[2]) / 2
    d.text((x, y), s, font=f, fill=fill, **(KW if rtl else {}))


def put_base(d, s, f, fill, base, right=None, cx=None):
    if right is not None: d.text((right, base), s, font=f, fill=fill, anchor="rs", **KW)
    else: d.text((cx, base), s, font=f, fill=fill, anchor="ms", **KW)


def wrap(d, s, f, maxw):
    lines, cur = [], ""
    for wd in s.split():
        t = (cur + " " + wd).strip()
        if cur and d.textlength(t, font=f, **KW) > maxw:
            lines.append(cur); cur = wd
        else:
            cur = t
    lines.append(cur)
    return lines


# ---------------- background plate ----------------
def background():
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    r = np.sqrt((xx - 270) ** 2 + (yy - 385) ** 2)
    g = np.interp(r, [0, 120, 240, 360, 420, 610, 870, 1100, 2400], [112, 87, 60, 36, 28, 14, 9, 3, 0])
    img = np.zeros((H, W, 3), np.float32)
    img[..., 0] = 6 + g; img[..., 1] = 5 + g * 0.11; img[..., 2] = 9 + g * 0.23
    img = np.clip(img, 0, 255).astype(np.uint8)
    img[:, ::60] = 255; img[::60, :] = 255            # 1px white grid every 60px
    return Image.fromarray(img, "RGB").convert("RGBA")


def header(im, date):
    d = ImageDraw.Draw(im)
    put(d, "PULSE", font("ExtraBold", 50, True), WHITE, 266, left=544, rtl=False)
    d.rectangle((712, 258, 715, 311), fill=RED)
    put(d, "IRAN24", font("Light", 50, True), WHITE, 266, right=900, rtl=False)
    put(d, "پوشش ویژه", font("Black", 64), WHITE, 357, right=899)
    put(d, date, font("Medium", 38), (216, 212, 216), 438, right=900)
    d.rectangle(UNDERLINE, fill=RED)
    cx, cy = CIRCLE_C
    d.ellipse((cx - CIRCLE_OUT, cy - CIRCLE_OUT, cx + CIRCLE_OUT, cy + CIRCLE_OUT), fill=RED)


def static_bottom(im):
    d = ImageDraw.Draw(im)
    d.rectangle(TICK_BAR, fill=RED)
    d.rectangle(TICK_LABEL, fill=WHITE)
    lb = TICK_LABEL
    f = font("Black", 44)
    put(d, "خبر فوری", f, RED, 1239, cx=(lb[0] + lb[2]) / 2 + 1)
    bx, by, br = BULLET
    d.ellipse((bx - br, by - br, bx + br, by + br), fill=WHITE)
    # QR
    d.rounded_rectangle(QR_BOX, 12, fill=WHITE)
    q = qrcode.QRCode(version=3, error_correction=qrcode.constants.ERROR_CORRECT_M, border=0)
    q.add_data("https://www.pulseiran24.com"); q.make(fit=False)
    m = np.array(q.get_matrix(), bool)
    qi = Image.fromarray(np.where(m, 0, 255).astype(np.uint8)).resize((QR_SIZE, QR_SIZE), Image.NEAREST)
    im.paste(qi.convert("RGBA"), QR_POS)
    put(d, "اسکن کنید", font("Black", 52), WHITE, 1352, left=270)
    d.polygon([(250, 1370), (259, 1362), (259, 1379)], fill=RED)
    put(d, "pulseiran24.com", font("Bold", 36, True), (236, 233, 237), 1421, left=270, rtl=False)


# ---------------- cards (RGBA, full-frame size, transparent) ----------------
def card_base(bar=None):
    c = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(c)
    d.rounded_rectangle(CARD_BOX, CARD_R, fill=(12, 11, 16, 242), outline=(255, 255, 255, 38), width=2)
    if bar: d.rectangle(BAR, fill=bar)
    return c, d


def news_card(i, item):
    col = BLUE if item.get("official") else (RED if item["ok"] else AMBER)
    c, d = card_base(col)
    lab = "اعلام رسمی" if item.get("official") else ("تأییدشده" if item["ok"] else "تأییدنشده")
    fl = font("ExtraBold", 38); lb = ink_box(d, lab, fl)
    px0 = PILL[2] - ((lb[2] - lb[0]) + 2 * PILL_PAD)            # pill hugs the label, right edge fixed
    d.rounded_rectangle((px0, PILL[1], PILL[2], PILL[3]), 34, fill=col)
    put(d, lab, fl, WHITE if item["ok"] else (20, 16, 10), 631, cx=(px0 + PILL[2]) / 2)
    put(d, f"{'۱۲۳۴۵۶'[i]} از ۶", font("Bold", 32), (172, 169, 174), 642, left=102)
    f = font("Black", 76)
    lines = wrap(d, item["head"], f, HEAD_MAXW)
    if len(lines) > 3:
        raise SystemExit(f"headline too long (>3 lines): {item['head']}")
    n = len(lines)
    for k, ln in enumerate(lines):
        put_base(d, ln, f, WHITE, HEAD_BASE + (k - (n - 1) / 2) * HEAD_PITCH, right=HEAD_RIGHT)
    d.rectangle(DIVIDER, fill=(58, 55, 59))
    fs = font("Medium", 36); st = "منبع: " + item["src"]
    b = ink_box(d, st, fs)
    d.text((860 - b[2], SRC_BASE), st, font=fs, fill=(202, 201, 206), anchor="ls", **KW)
    return c


def intro_card(date):
    c, d = card_base()
    f = font("Black", 84)
    put_base(d, "آخرین خبرهای", f, WHITE, INTRO_B1, cx=480)
    put_base(d, "حمله به ایران", f, WHITE, INTRO_B2, cx=480)
    put(d, date, font("Medium", 40), (214, 213, 218), 1005, cx=479)
    return c


def outro_card():
    c, d = card_base()
    f = font("Black", 84)
    put_base(d, "خبر کامل", f, WHITE, INTRO_B1, cx=480)
    put_base(d, "و راستی‌آزمایی", f, WHITE, INTRO_B2, cx=480)
    put(d, "پالس ایران ۲۴ را دنبال کنید", font("Medium", 40), (212, 211, 216), 1004, cx=480)
    d.rounded_rectangle((280, 1050, 679, 1125), 14, fill=RED)
    put(d, "pulseiran24.com", font("SemiBold", 46, True), WHITE, 1068, cx=479.5, rtl=False)
    return c


# baselines calibrated against the reference video
HEAD_BASE = 0; INTRO_B1 = 0; INTRO_B2 = 0; PILL_URL_SIZE = 45; SRC_BASE = 0; PILL_PAD = 23


def calibrate():
    global HEAD_BASE, INTRO_B1, INTRO_B2, PILL_URL_SIZE, SRC_BASE, PILL_PAD
    d = ImageDraw.Draw(Image.new("L", (10, 10)))
    f = font("Black", 76)
    # reference: middle line «بازگشایی تنگهٔ هرمز را به» ink top at y=848
    b = d.textbbox((0, 0), "بازگشایی تنگهٔ هرمز را به", font=f, anchor="rs", **KW)
    HEAD_BASE = 848 - b[1]
    b = d.textbbox((0, 0), "منبع: الجزیره / رویترز", font=font("Medium", 36), anchor="ls", **KW); SRC_BASE = 1111 - b[1]
    f = font("Black", 84)
    b = d.textbbox((0, 0), "مرور خبرهای", font=f, anchor="ms", **KW); INTRO_B1 = 758 - b[1]
    b = d.textbbox((0, 0), "صبح ایران", font=f, anchor="ms", **KW); INTRO_B2 = 874 - b[1]
    b = d.textbbox((0, 0), "تأییدشده", font=font("ExtraBold", 38), **KW)
    PILL_PAD = (185 - (b[2] - b[0])) / 2          # verified pill in reference = 185px wide


def ticker_strip(text):
    f = font("Black", 46)
    d = ImageDraw.Draw(Image.new("L", (10, 10)))
    b = ink_box(d, text, f)
    unit = int(round((b[2] - b[0]) + TICKER_GAP))
    strip = Image.new("RGBA", (unit, 85), (0, 0, 0, 0))
    ImageDraw.Draw(strip).text((-b[0], 1231 - 1216 - b[1]), text, font=f, fill=WHITE, **KW)
    return strip, unit


def logo_frames():
    tmp = tempfile.mkdtemp()
    subprocess.run(f"ffmpeg -v error -y -i logo.mp4 -vf fps=30 {tmp}/%04d.png", shell=True, check=True)
    files = sorted(os.listdir(tmp))
    s = 2 * CIRCLE_IN; z = LOGO_SCALE; o = (z - s) // 2
    mask = Image.new("L", (s * 4, s * 4), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, s * 4 - 1, s * 4 - 1), fill=255)
    mask = mask.resize((s, s), Image.LANCZOS)
    fr = [Image.open(f"{tmp}/{n}").convert("RGB").resize((z, z), Image.LANCZOS).crop((o, o, o + s, o + s)) for n in files]
    return fr, mask


def ease_out(t): t = max(0.0, min(1.0, t)); return 1 - (1 - t) ** 3


def with_alpha(img, a):
    if a >= 0.999: return img
    c = img.copy(); c.putalpha(c.getchannel("A").point(lambda v: int(v * a))); return c


def persian_today():
    """e.g. «یکشنبه ۵ مهر ۱۴۰۵» (Europe/Berlin date). Needs: pip install jdatetime"""
    import datetime, jdatetime
    from zoneinfo import ZoneInfo
    g = datetime.datetime.now(ZoneInfo("Europe/Berlin")).date()
    j = jdatetime.date.fromgregorian(date=g)
    days = ["دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه", "یکشنبه"]
    months = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"]
    fa = str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹")
    return f"{days[g.weekday()]} {str(j.day).translate(fa)} {months[j.month - 1]} {str(j.year).translate(fa)}"


class Renderer:
    def __init__(self, content):
        calibrate()
        if not content.get("date"): content["date"] = persian_today()
        assert len(content["items"]) == N_ITEMS, "exactly 6 items"
        self.plate = background(); header(self.plate, content["date"]); static_bottom(self.plate)
        self.cards = [intro_card(content["date"])] + [news_card(i, it) for i, it in enumerate(content["items"])] + [outro_card()]
        self.starts = [0.0] + [INTRO + CARD * i for i in range(N_ITEMS)] + [INTRO + CARD * N_ITEMS]
        self.ends = self.starts[1:] + [DUR]
        self.strip, self.unit = ticker_strip(content["ticker"])
        self.logo, self.cmask = logo_frames()

    def frame(self, n):
        t = n / FPS
        fr = self.plate.copy()
        cx, cy = CIRCLE_C; s = 2 * CIRCLE_IN
        fr.paste(self.logo[n % len(self.logo)], (int(cx - CIRCLE_IN + 0.5), int(cy - CIRCLE_IN + 0.5)), self.cmask)
        # card
        k = max(i for i, st in enumerate(self.starts) if t >= st)
        lt = t - self.starts[k]; ln = self.ends[k] - self.starts[k]
        a = min(1.0, lt / FADE_IN)
        if k != len(self.cards) - 1: a *= max(0.0, min(1.0, (ln - lt) / FADE_OUT))
        dx = int(round(SLIDE * (1 - ease_out(lt / SLIDE_T))))
        c = with_alpha(self.cards[k], a)
        fr.alpha_composite(c, (dx, 0)) if dx == 0 else fr.alpha_composite(c.crop((0, 0, W - dx, H)), (dx, 0))
        # ticker (clipped to x < TICK_CLIP), scrolling left -> right
        reg = Image.new("RGBA", (TICK_CLIP, 85), (0, 0, 0, 0))
        off = int(t * TICKER_SPEED) % self.unit
        x = off - self.unit
        while x < TICK_CLIP:
            reg.alpha_composite(self.strip, (x, 0)) if x >= 0 else reg.alpha_composite(self.strip.crop((-x, 0, self.unit, 85)), (0, 0))
            x += self.unit
        fr.alpha_composite(reg, (0, 1216))
        out = fr.convert("RGB")
        g = 1.0
        if t < GFADE_IN: g = t / GFADE_IN
        elif t > DUR - GFADE_OUT: g = max(0.0, (DUR - t) / GFADE_OUT)
        if g < 1: out = Image.blend(Image.new("RGB", (W, H)), out, g)
        return out


def main():
    content = json.load(open(sys.argv[1], encoding="utf-8"))
    r = Renderer(content)
    if "--frame" in sys.argv:
        i = sys.argv.index("--frame"); r.frame(int(float(sys.argv[i + 1]) * FPS)).save(sys.argv[i + 2]); return
    out = sys.argv[2]
    ff = subprocess.Popen(
        f"ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r {FPS} -i - "
        f"-f lavfi -t {DUR} -i anullsrc=r=48000:cl=stereo -map 0:v -map 1:a "
        f"-c:v libx264 -preset medium -crf 18 -profile:v high -pix_fmt yuv420p "
        f"-c:a aac -b:a 128k -shortest -movflags +faststart '{out}'", shell=True, stdin=subprocess.PIPE)
    for n in range(int(DUR * FPS)):
        ff.stdin.write(r.frame(n).tobytes())
    ff.stdin.close(); ff.wait()


if __name__ == "__main__":
    main()
