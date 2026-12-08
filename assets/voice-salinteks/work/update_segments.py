#!/usr/bin/env python3
"""Re-time SalinTeksFoto.tsx segments to the current words.json (any duration).

- SEGMENTS boundaries := line start_frames (last segment ends at TOTAL).
- SEL/SALIN/PASTE frames := word frames for blok / Salin, / tempel. (line 5).
- durationInFrames := TOTAL = round(duration * 30).
- Comment lines updated to match. Everything else in the component
  (kickers, headlines, phone modes, expressions, poses) is untouched.
"""
import json
import re

ROOT = "/home/hatch/workspace/remotion-45s-salin-teks"
d = json.load(open(f"{ROOT}/assets/voice-salinteks/words.json"))
lines = d["lines"]
assert len(lines) == 10
TOTAL = int(round(d["duration"] * 30))
starts = [l["start_frame"] for l in lines] + [TOTAL]

words = {w["text"]: w for w in d["words"] if w["line"] == 5}
sel, salin, paste = (round(words[k]["start"] * 30) for k in ("blok", "Salin,", "tempel."))
sel_s, salin_s, paste_s = (words[k]["start"] for k in ("blok", "Salin,", "tempel."))
print(f"TOTAL={TOTAL} SEL={sel} SALIN={salin} PASTE={paste}")

path = f"{ROOT}/src/SalinTeksFoto.tsx"
src = open(path, encoding="utf-8").read()


def seg_repl(m):
    n = int(m.group(1))
    return f"{{ start: {starts[n-1]}, end: {starts[n]}, line: {n},"


src2, cnt = re.subn(r"\{ start: \d+, end: \d+, line: (\d+),", seg_repl, src)
assert cnt == 10, f"segments replaced: {cnt}"

# Comment block above the segments (3 lines, any previous numbers/duration).
src2, cnt = re.subn(
    r"// Segments cover 0-\d+ contiguously[^\n]*\n// [^\n]*\n// \(voiceover-45s\.mp3, [\d.]+s\)\. Frame numbers = seconds \* 30\.",
    f"// Segments cover 0-{TOTAL} contiguously ({d['duration']:.1f}s — Ezan + Bilqis VO, re-timed\n// 2026-12-09); each segment's spoken line comes from SALIN_LINES\n// (voiceover-45s.mp3, {d['duration']:.2f}s). Frame numbers = seconds * 30.",
    src2)
assert cnt == 1, f"segment comment replaced: {cnt}"

src2 = re.sub(r'// Word timings \(frames\) driving the phone animation in segment 5:\n// "blok" [\d.]+s -> f\d+, "Salin" [\d.]+s -> f\d+, "tempel" [\d.]+s -> f\d+\.',
    f'// Word timings (frames) driving the phone animation in segment 5:\n// "blok" {sel_s:.2f}s -> f{sel}, "Salin" {salin_s:.2f}s -> f{salin}, "tempel" {paste_s:.2f}s -> f{paste}.',
    src2)
src2 = re.sub(r"const SEL_FRAME = \d+;", f"const SEL_FRAME = {sel};", src2)
src2 = re.sub(r"const SALIN_FRAME = \d+;", f"const SALIN_FRAME = {salin};", src2)
src2 = re.sub(r"const PASTE_FRAME = \d+;", f"const PASTE_FRAME = {paste};", src2)
src2, cnt = re.subn(r"durationInFrames=\{\d+\}", f"durationInFrames={{{TOTAL}}}", src2)
assert cnt == 1, f"durationInFrames replaced: {cnt}"

open(path, "w", encoding="utf-8").write(src2)
print("patched src/SalinTeksFoto.tsx")
