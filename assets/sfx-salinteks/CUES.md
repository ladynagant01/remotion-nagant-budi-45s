# SFX cues — Salin Teks dari Foto (38 detik, voiceover ElevenLabs)

Sumber: Mixkit (dipakai juga di v3, `~/workspace/remotion/assets/sfx-v3/`).
Standar repo: SFX -6 dB dari voice, voice tidak diubah; mix akhir -16 LUFS, TP < -4 dBFS.
Tanpa musik latar (seperti v3).

Re-timing 2026-12-09: voiceover ElevenLabs (Budi = Liam, Nagan = Jessica;
Ezan + Bilqis tidak bisa dipakai via API — akun paket gratis, 402
paid_plan_required untuk library voices). Durasi video 45 -> 38 detik
(ElevenLabs ~2,4 kata/detik vs edge-tts ~1,4; gap antarbaris 1,002 dtk).
Mix akhir terukur: -17,3 LUFS / TP -4,1 dBFS (1,3 dB di bawah target -16 —
lihat catatan loudness di `assets/voice-salinteks/work/mix_sfx.py`).

| # | Waktu | SFX | Alasan |
|---|-------|-----|--------|
| 1 | 0,30 dtk | typing-smartphone.mp3 (4,5 dtk) | Budi ngetik ulang manual (baris 1) |
| 2 | 7,44 dtk | whoosh-fast-transition.mp3 (1,76 dtk) | Nagan masuk (tepat sebelum baris 3, 7,59 dtk) |
| 3 | 17,46 dtk | pop-cartoon-bubble.mp3 (0,52 dtk) | Teks terblok kuning, kata "blok" 17,55 dtk |
| 4 | 18,51 dtk | ding-game-reveal.mp3 (2,27 dtk) | Tombol Salin diketuk, kata "Salin" 18,56 dtk |
| 5 | 19,21 dtk | click-classic.mp3 (0,29 dtk) | Tempel ke chat, kata "tempel" 19,24 dtk |
| 6 | 33,03 dtk | pop-message-alert.mp3 (1,06 dtk) | Teks berhasil ditempel, kata "kesalin" 33,06 dtk |
