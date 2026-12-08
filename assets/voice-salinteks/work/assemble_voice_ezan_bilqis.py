#!/usr/bin/env python3
"""Assemble website ElevenLabs per-line voiceover (Ezan + Bilqis) into
voiceover-45s.mp3 + words.json.

Sources: 10 MP3 dari Lady (generate di website ElevenLabs), ~/workspace/user/files/.
- Verifikasi isi: faster-whisper tiny (id) — semua 10 file cocok dengan barisnya
  (lihat work/transcribe-ezan-bilqis.json; overlap rendah di beberapa baris
  karena Whisper tiny salah dengar, tapi isi jelas baris yang dimaksud).
- Word timing: timestamp kata Whisper, dipetakan ke kata naskah lewat rencana
  merge/split eksplisit per baris (ALIGN). Akurasi ±0,2 dtk.
- Trim silence per baris (silencedetect -40dB). Gap uniform menuju TARGET 45,0 dtk,
  tail 0,7 dtk. NO atempo. Voiceover sendiri di-loudnorm I=-16/TP=-4 (seperti
  versi Liam/Jessica) — final mix di-mix_sfx.py.
"""
import json
import os
import re
import shutil
import subprocess

SRC = os.path.expanduser("~/workspace/user/files")
ROOT = os.path.expanduser("~/workspace/remotion-45s-salin-teks")
WORK = os.path.join(ROOT, "assets/voice-salinteks/work")
LINES_DIR = os.path.join(WORK, "lines-ezan-bilqis")
OUTDIR = os.path.join(ROOT, "assets/voice-salinteks")
TARGET = 45.0
TAIL = 0.70

# (line, who, source file, script text)
LINES = [
    (1, "budi", "Budi_Vo_1.mp3", "Capek banget! Foto tulisan segini, mesti diketik ulang satu-satu!"),
    (2, "budi", "Budi_Vo_2.mp3", "Setengah jam, baru separuh halaman!"),
    (3, "nagan", "Nagant_Vo3.mp3", "Ngapain diketik manual? HP kamu bisa baca sendiri tulisannya."),
    (4, "nagan", "Nagant_Vo4.mp3", "Satu, buka fotonya di Google Foto. Dua, ketuk ikon Lens."),
    (5, "nagan", "Nagant_Vo5.mp3", "Tiga, blok teksnya, ketuk Salin, terus tempel. Beres!"),
    (6, "budi", "Budi_Vo_3.mp3", "Lah, segampang itu?!"),
    (7, "nagan", "Nagant_Vo7.mp3", "iPhone beda dikit: tekan tulisannya, itu Live Text."),
    (8, "nagan", "Nagant_Vo8.mp3", "Cek dulu angkanya, kadang salah baca."),
    (9, "budi", "Budi_Vo_4.mp3", "Gue coba sekarang. Wah, langsung kesalin semua!"),
    (10, "nagan", "Nagant_Vo10.mp3", "Coba sekarang, tag teman yang masih ngetik manual!"),
]

# Per line: list of groups. Each group = (whisper token indices, [script words]).
# Token index = position in the whisper "words" list of that file (see
# work/transcribe-ezan-bilqis.json). 1 token -> 1 word: use token times.
# N tokens -> 1 word: span first.start..last.end. 1 token -> N words: split
# span proportionally by character length.
ALIGN = {
    1: [([0], ["Capek"]), ([1], ["banget!"]), ([2], ["Foto"]), ([3], ["tulisan"]),
        ([4], ["segini,"]), ([5], ["mesti"]), ([6, 7], ["diketik"]), ([8], ["ulang"]),
        ([9, 10], ["satu-satu!"])],
    2: [([0], ["Setengah"]), ([1], ["jam,"]), ([2], ["baru"]), ([3], ["separuh"]),
        ([4], ["halaman!"])],
    3: [([0, 1], ["Ngapain"]), ([2], ["diketik"]), ([3, 4], ["manual?"]),
        ([5], ["HP"]), ([6], ["kamu"]), ([7], ["bisa"]), ([8], ["baca"]),
        ([9], ["sendiri"]), ([10], ["tulisannya."])],
    4: [([0], ["Satu,"]), ([1], ["buka"]), ([2, 3], ["fotonya"]), ([4], ["di"]),
        ([5], ["Google"]), ([6], ["Foto."]), ([7], ["Dua,"]), ([8], ["ketuk"]),
        ([9], ["ikon"]), ([10], ["Lens."])],
    5: [([0], ["Tiga,"]), ([1], ["blok"]), ([2], ["teksnya,"]), ([3], ["ketuk"]),
        ([4], ["Salin,"]), ([5], ["terus", "tempel."]), ([6], ["Beres!"])],
    6: [([0], ["Lah,"]), ([1], ["segampang"]), ([2], ["itu?!"])],
    7: [([0], ["iPhone"]), ([1], ["beda"]), ([2], ["dikit:"]), ([3], ["tekan"]),
        ([4], ["tulisannya,"]), ([5], ["itu"]), ([6], ["Live", "Text."])],
    8: [([0], ["Cek"]), ([1], ["dulu"]), ([2], ["angkanya,"]), ([3, 4], ["kadang"]),
        ([5], ["salah"]), ([6], ["baca."])],
    9: [([0, 1, 2, 3], ["Gue", "coba", "sekarang."]), ([4], ["Wah,"]),
        ([5], ["langsung"]), ([6, 7], ["kesalin"]), ([8], ["semua!"])],
    10: [([0], ["Coba"]), ([1], ["sekarang,"]), ([2], ["tag"]), ([3], ["teman"]),
         ([4], ["yang"]), ([5], ["masih", "ngetik"]), ([6], ["manual!"])],
}


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError(f"{' '.join(cmd)}\n{r.stderr[-800:]}")
    return r


def dur(path):
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                      "-of", "csv=p=0", path]).stdout.strip())


def trim_silence(src, dst):
    r = run(["ffmpeg", "-v", "info", "-i", src, "-af",
             "silencedetect=noise=-40dB:d=0.05", "-f", "null", "-"])
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", r.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r.stderr)]
    silences = list(zip(starts, ends))
    total = dur(src)
    lead = 0.0
    if silences and float(silences[0][0]) == 0.0:
        lead = float(silences[0][1])
    trail = 0.0
    if silences:
        s, e = float(silences[-1][0]), float(silences[-1][1])
        if abs(e - total) < 0.05:
            trail = total - s
    run(["ffmpeg", "-y", "-v", "error", "-ss", f"{lead:.3f}", "-i", src,
         "-t", f"{total - lead - trail:.3f}", "-c:a", "libmp3lame", "-b:a", "192k", dst])
    return lead, dur(dst)


def split_span(s, e, words):
    """Split time span [s, e] over words proportionally by char length."""
    lens = [max(len(w), 1) for w in words]
    total = sum(lens)
    out, t = [], s
    acc = 0
    for w, ln in zip(words, lens):
        acc += ln
        nxt = s + (e - s) * acc / total
        out.append((w, t, nxt))
        t = nxt
    return out


def main():
    os.makedirs(LINES_DIR, exist_ok=True)
    tr = json.load(open(os.path.join(WORK, "transcribe-ezan-bilqis.json"), encoding="utf-8"))
    lines = []
    for line_no, who, fname, text in LINES:
        src = os.path.join(SRC, fname)
        raw = os.path.join(LINES_DIR, f"line{line_no:02d}-{who}.mp3")
        shutil.copyfile(src, raw)
        trimmed = os.path.join(LINES_DIR, f"line{line_no:02d}-{who}-trim.mp3")
        lead, d = trim_silence(src, trimmed)
        wtokens = tr[fname]["words"]
        # sanity: ALIGN token indices must cover the token list
        used = sorted(i for grp, _ in ALIGN[line_no] for i in grp)
        assert used == list(range(len(wtokens))), \
            f"line {line_no}: ALIGN tokens {used} != whisper tokens 0..{len(wtokens)-1}"
        words = []
        for idxs, swords in ALIGN[line_no]:
            s = wtokens[idxs[0]]["start"]
            e = wtokens[idxs[-1]]["end"]
            if len(swords) == 1:
                words.append({"start": s, "end": e, "text": swords[0]})
            else:
                for w, ws, we in split_span(s, e, swords):
                    words.append({"start": ws, "end": we, "text": w})
        lines.append({"line": line_no, "who": who, "text": text, "trimmed": trimmed,
                      "lead": lead, "trim_dur": d, "words": words})
        print(f"line {line_no:02d} {who}: raw {dur(src):.2f}s -> trim {d:.2f}s "
              f"(lead {lead:.2f}s), {len(words)} words", flush=True)

    total_speech = sum(l["trim_dur"] for l in lines)
    gap = (TARGET - TAIL - total_speech) / (len(lines) - 1)
    gap = max(0.15, min(gap, 1.20))
    print(f"speech {total_speech:.2f}s, gap {gap:.3f}s (clamped 0.15-1.20, no atempo)")

    starts, t = [], 0.0
    for l in lines:
        starts.append(t)
        t += l["trim_dur"] + gap
    speech_end = starts[-1] + lines[-1]["trim_dur"]
    print(f"spoken content ends {speech_end:.2f}s; file padded to {TARGET:.2f}s "
          f"(last {TARGET - speech_end:.2f}s = end-card hold)")

    inputs, filters = [], []
    for i, l in enumerate(lines):
        inputs += ["-i", l["trimmed"]]
        ms = int(round(starts[i] * 1000))
        filters.append(f"[{i}:a]adelay={ms}|{ms}[a{i}]")
    filt = (";".join(filters) + ";" + "".join(f"[a{i}]" for i in range(len(lines))) +
            f"amix=inputs={len(lines)}:normalize=0,"
            f"apad=whole_dur={TARGET},loudnorm=I=-16:TP=-4:LRA=11[aout]")
    out_mp3 = os.path.join(OUTDIR, "voiceover-45s.mp3")
    run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", filt,
         "-map", "[aout]", "-c:a", "libmp3lame", "-b:a", "192k", out_mp3])
    print(f"wrote {out_mp3}: {dur(out_mp3):.2f}s")

    words, line_times = [], []
    for l, start in zip(lines, starts):
        line_times.append({
            "line": l["line"], "who": l["who"],
            "start": round(start, 3), "end": round(start + l["trim_dur"], 3),
            "start_frame": int(round(start * 30)),
            "end_frame": int(round((start + l["trim_dur"]) * 30)),
            "text": l["text"],
        })
        for w in l["words"]:
            ws = start + (w["start"] - l["lead"])
            we = start + (w["end"] - l["lead"])
            if we <= 0:
                continue
            words.append({"start": round(max(ws, 0.0), 3), "end": round(we, 3),
                          "text": w["text"], "who": l["who"], "line": l["line"]})
    words.sort(key=lambda w: w["start"])
    data = {"duration": TARGET, "fps": 30, "gap": round(gap, 3),
            "atempo": 1.0, "lines": line_times, "words": words,
            "voices": {"budi": "Ezan - Natural (website ElevenLabs)",
                       "nagan": "Bilqis - Soft Indonesian Teacher (website ElevenLabs)"},
            "note": "Word timing: faster-whisper tiny (id) word timestamps mapped to "
                    "script words via explicit merge/split plan; accuracy +/-0.2s. "
                    "Voiceover: 10 MP3 from Lady, generated on the ElevenLabs website "
                    "(Ezan + Bilqis), assembled 2026-12-09."}
    with open(os.path.join(OUTDIR, "words.json"), "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f"words.json: {len(words)} words, {len(line_times)} lines")
    print("SPOKEN:", " ".join(w["text"] for w in words))
    print("LINE TIMES:")
    for lt in line_times:
        print(f"  L{lt['line']:02d} {lt['who']:5s} {lt['start']:6.2f}-{lt['end']:6.2f}s "
              f"f{lt['start_frame']}-{lt['end_frame']}")


if __name__ == "__main__":
    main()
