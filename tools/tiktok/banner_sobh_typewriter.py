#!/usr/bin/env python3
"""Pulse Iran 24 — «بنر صبح» با افکت تایپ ماشینی (تأیید علیرضا، ۱ نوامبر ۲۰۲۶).
banner_sobh_template.py دست نمی‌خورد؛ این فایل فقط تیتر کارت‌ها را حرف‌به‌حرف (تایپ ماشینی) ظاهر می‌کند.
Usage: python3 banner_sobh_typewriter.py content.json out.mp4 [--frame T out.png]
"""
import json, sys, subprocess
from PIL import ImageDraw
import banner_sobh_template as T
import logo_sat; logo_sat.apply()   # ماهواره‌های چرخان روی لوگو

TYPE_START = 0.35   # s after card start
TYPE_DUR = 1.9      # s to type the whole headline
CURSOR = "|"


class TypeRenderer(T.Renderer):
    def __init__(self, content):
        super().__init__(content)
        self.items = content["items"]
        self.bases, self.lines = [], []
        f = T.font("Black", 76)
        for i, it in enumerate(self.items):
            self.bases.append(T.news_card(i, dict(it, head="")))
            d = ImageDraw.Draw(self.bases[-1].copy())
            ls = T.wrap(d, it["head"], f, T.HEAD_MAXW)
            if len(ls) > 3: raise SystemExit(f"headline too long (>3 lines): {it['head']}")
            self.lines.append(ls)
        self.full = list(self.cards)

    def card_at(self, i, lt):
        ls = self.lines[i]; total = sum(len(l) for l in ls)
        p = max(0.0, min(1.0, (lt - TYPE_START) / TYPE_DUR)); shown = int(round(total * p))
        if shown >= total: return self.full[i + 1]
        c = self.bases[i].copy(); d = ImageDraw.Draw(c); f = T.font("Black", 76); n = len(ls)
        left = shown
        for k, ln in enumerate(ls):
            if left <= 0: break
            part = ln[:left]; left -= len(ln)
            if left < 0: part = part.rstrip() + CURSOR
            T.put_base(d, part, f, T.WHITE, T.HEAD_BASE + (k - (n - 1) / 2) * T.HEAD_PITCH, right=T.HEAD_RIGHT)
        return c

    def frame(self, n):
        t = n / T.FPS
        k = max(i for i, st in enumerate(self.starts) if t >= st)
        if 1 <= k <= T.N_ITEMS:
            self.cards[k] = self.card_at(k - 1, t - self.starts[k])
        return super().frame(n)


def main():
    content = json.load(open(sys.argv[1], encoding="utf-8"))
    r = TypeRenderer(content)
    if "--frame" in sys.argv:
        i = sys.argv.index("--frame"); r.frame(int(float(sys.argv[i + 1]) * T.FPS)).save(sys.argv[i + 2]); return
    out = sys.argv[2]; W, H, FPS, DUR = T.W, T.H, T.FPS, T.DUR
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
