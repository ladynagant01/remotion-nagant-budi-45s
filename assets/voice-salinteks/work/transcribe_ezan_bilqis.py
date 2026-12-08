#!/usr/bin/env python3
"""Transcribe the 10 website ElevenLabs MP3s with faster-whisper (tiny, id),
word timestamps on. Verifies file->line mapping against the script.
Output: work/transcribe-ezan-bilqis.json + a comparison table on stdout."""
import json
import os
import re
import sys

sys.path.insert(0, os.path.expanduser("~/.whisper-venv/lib/python3.11/site-packages"))
# fallback: let the venv python be used to run this script instead
from faster_whisper import WhisperModel

FILES = os.path.expanduser("~/workspace/user/files")
WORK = os.path.expanduser("~/workspace/remotion-45s-salin-teks/assets/voice-salinteks/work")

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


def norm(s):
    return re.sub(r"[^a-z0-9 ]", "", s.lower()).split()


def main():
    model = WhisperModel("tiny", device="cpu", compute_type="int8")
    out = {}
    for line_no, who, fname, expected in LINES:
        path = os.path.join(FILES, fname)
        segments, info = model.transcribe(path, language="id", word_timestamps=True,
                                          vad_filter=True)
        words = []
        text_parts = []
        for seg in segments:
            text_parts.append(seg.text)
            for w in (seg.words or []):
                words.append({"word": w.word.strip(), "start": round(w.start, 3),
                              "end": round(w.end, 3), "prob": round(w.probability, 3)})
        text = " ".join(text_parts).strip()
        exp_words = norm(expected)
        got_words = norm(text)
        overlap = len(set(exp_words) & set(got_words))
        out[fname] = {"line": line_no, "who": who, "expected": expected,
                      "transcribed": text, "words": words,
                      "overlap": f"{overlap}/{len(exp_words)}"}
        print(f"L{line_no:02d} {fname}: overlap {overlap}/{len(exp_words)}")
        print(f"     EXP: {expected}")
        print(f"     GOT: {text}")
    json.dump(out, open(os.path.join(WORK, "transcribe-ezan-bilqis.json"), "w",
                        encoding="utf-8"), ensure_ascii=False, indent=1)
    print("wrote work/transcribe-ezan-bilqis.json")


if __name__ == "__main__":
    main()
