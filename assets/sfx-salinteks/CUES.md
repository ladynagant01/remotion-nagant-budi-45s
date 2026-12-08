# SFX cues — Salin Teks dari Foto (45 detik, voiceover Ezan + Bilqis)

Sumber: Mixkit (dipakai juga di v3, `~/workspace/remotion/assets/sfx-v3/`).
Standar repo: SFX -6 dB dari voice, voice tidak diubah; mix akhir -16 LUFS, TP < -4 dBFS.
Tanpa musik latar (seperti v3).

Re-timing 2026-12-09: voiceover Ezan + Bilqis dari website ElevenLabs
(10 MP3 dari Lady, 1 file per baris; dirakit + word timing faster-whisper
tiny ±0,2 dtk). Durasi video 38 -> 45 detik (ucapan 34,14 dtk + jeda
antarbaris 1,129 dtk; gap uniform, tanpa atempo).
Mix akhir terukur: -16,2 LUFS / TP -4,1 dBFS (0,2 dB di bawah target -16 —
lihat catatan loudness di `assets/voice-salinteks/work/mix_sfx.py`).
Versi sebelumnya (Liam + Jessica, 38 dtk): -17,3 LUFS / TP -4,1 dBFS,
cue lama tersimpan di `final-mix-45s-liam-jessica.mp3`.

| # | Waktu | SFX | Alasan |
|---|-------|-----|--------|
| 1 | 0,30 dtk | typing-smartphone.mp3 (4,5 dtk) | Budi ngetik ulang manual (baris 1) |
| 2 | 9,12 dtk | whoosh-fast-transition.mp3 (1,76 dtk) | Nagan masuk (tepat sebelum baris 3, 9,27 dtk) |
| 3 | 21,50 dtk | pop-cartoon-bubble.mp3 (0,52 dtk) | Teks terblok kuning, kata "blok" 21,60 dtk |
| 4 | 23,00 dtk | ding-game-reveal.mp3 (2,27 dtk) | Tombol Salin diketuk, kata "Salin" 23,07 dtk |
| 5 | 23,96 dtk | click-classic.mp3 (0,29 dtk) | Tempel ke chat, kata "tempel" 24,00 dtk |
| 6 | 39,43 dtk | pop-message-alert.mp3 (1,06 dtk) | Teks berhasil ditempel, kata "kesalin" 39,47 dtk |
