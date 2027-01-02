#!/usr/bin/env python3
"""Pulse Iran 24 — background music bed for EVERY news video (approved by Alireza 2026-11-23).

Mixes a track from his Drive music folder ("audio", folderId 1vx27EdYw4GnO9uRdrCYw1n3lntDB7SvR)
under the clip's own audio. Music loops to the clip length, fades in 1.5 s / out 2.5 s,
sits at volume 0.58 and ducks automatically under speech (sidechain: threshold 0.08,
ratio 5, release 220 ms). Video stream is copied untouched.

Apply it to the CONTENT clip BEFORE brand_wrap.py, so his own intro/outro keep their sound:
  python3 music_bed.py IN.mp4 MUSIC.mp3 OUT.mp4 [--vol 0.58]
"""
import subprocess, sys

def dur(p):
    return float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).strip())

def main():
    a = sys.argv[1:]
    vol = 0.58
    if "--vol" in a:
        i = a.index("--vol"); vol = float(a[i + 1]); del a[i:i + 2]
    inp, music, out = a
    d = dur(inp)
    has_audio = bool(subprocess.check_output(
        ["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index",
         "-of", "csv=p=0", inp]).strip())
    fo = max(d - 2.5, 0)
    mus = (f"[1:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{d:.3f},"
           f"afade=t=in:d=1.5,afade=t=out:st={fo:.3f}:d=2.5,volume={vol}[m]")
    if has_audio:
        fc = (f"{mus};[0:a]aresample=48000,aformat=channel_layouts=stereo,asplit=2[v][sc];"
              f"[m][sc]sidechaincompress=threshold=0.08:ratio=5:attack=20:release=220[md];"
              f"[v][md]amix=inputs=2:duration=first:normalize=0[a]")
    else:
        fc = mus.replace("[m]", "[a]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", inp, "-stream_loop", "-1", "-i", music,
                    "-filter_complex", fc, "-map", "0:v", "-map", "[a]", "-c:v", "copy",
                    "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-ac", "2", "-t", f"{d:.3f}",
                    "-movflags", "+faststart", out], check=True)
    print("ok", out, round(d, 2), "s")

if __name__ == "__main__":
    main()
