# SOUND.md — WaTanpaSimpanV3 (WA Tanpa Simpan Nomor, v3 — Nagan & Budi, 60 dtk)

## Pilihan audio
- **Tanpa musik latar.** Prioritas: voiceover > SFX. Dialog tutorial padat (13 blok suara
  dalam 60 dtk, jeda antar kalimat hanya 0,55 dtk) — musik akan mengganggu. Diputuskan
  tanpa musik, seperti v2.
- Voiceover: **satu suara Ezan Natural (ElevenLabs)**, file asli Lady
  `ElevenLabs_2026-12-07T11_34_32_Ezan_-_Natural_pvc_s50_sim75_v4.mp3`, diringkas dari
  85,97 dtk menjadi `voiceover-60s.mp3` (60,00 dtk) dengan membuang label produksi,
  awalan nama pembicara, dan 2 kalimat non-esensial (lihat `SCRIPT-V3-60s.md`).
  Tidak ada re-record, tidak ada perubahan kecepatan/pitch (0,00x speed-up).
- SFX: file rekaman asli dari Mixkit (Mixkit Free License), diunduh saat runtime ke
  `assets/sfx-v3/` — BUKAN hasil sintesis oscillator/beep, dan BUKAN dari bundled library
  sound-effects (library itu tidak ada di mesin ini). Enam file dipakai ulang dari v2
  (file Mixkit yang sama), satu notif HP baru diunduh untuk v3.

## SFX yang dipakai (cue → file)
| t (detik) | Cue | File |
|---|---|---|
| 0.00 | Judul hook muncul | pop-message-alert.mp3 |
| 5.53 | Whoosh sebelum Budi ribet | whoosh-fast-transition.mp3 (trim 0.7 dtk) |
| 5.60 | Judul Budi ribet muncul | pop-cartoon-bubble.mp3 |
| 9.98 | Whoosh sebelum Budi bertanya | whoosh-fast-transition.mp3 (trim 0.7 dtk) |
| 10.05 | Judul EMANG BISA muncul | pop-message-alert.mp3 |
| 13.08 | Whoosh sebelum Nagan datang | whoosh-fast-transition.mp3 (trim 0.7 dtk) |
| 13.15 | Judul NAGAN DATANG muncul | pop-cartoon-bubble.mp3 |
| 16.13 | Whoosh sebelum Nagan intro | whoosh-fast-transition.mp3 (trim 0.7 dtk) |
| 16.20 | Judul BISA DONG muncul | pop-message-alert.mp3 |
| 20.53 | Whoosh sebelum Langkah 1 | whoosh-fast-transition.mp3 (trim 0.7 dtk) |
| 20.60 | Judul Langkah 1 muncul | pop-cartoon-bubble.mp3 |
| 23.78 | Whoosh sebelum Langkah 2 | whoosh-fast-transition.mp3 (trim 0.7 dtk) |
| 23.85 | Judul Langkah 2 muncul | pop-message-alert.mp3 |
| 25.10–33.34 | Suara ketik selama animasi ketik wa.me + angka | typing-smartphone.mp3 (pre-loop 8.24 dtk, volume 12%) |
| 35.08 | Whoosh sebelum Langkah 3 | whoosh-fast-transition.mp3 (trim 0.7 dtk) |
| 35.15 | Judul Langkah 3 muncul | pop-cartoon-bubble.mp3 |
| 36.34 | Ketuk tombol Lanjutkan ke Chat | click-classic.mp3 |
| **38.35** | **NOTIF HANDPHONE — chat WhatsApp terbuka** | **notif-positive.mp3 (trim 1.2 dtk)** |
| 38.65 | Ding pesan masuk "Halo, saya mau tanya..." | ding-game-reveal.mp3 (trim 1.2 dtk) |
| 38.78 | Whoosh sebelum segmen chat kebuka | whoosh-fast-transition.mp3 (trim 0.7 dtk) |
| 38.85 | Judul CHAT LANGSUNG KEBUKA muncul | pop-message-alert.mp3 |
| 44.23 | Whoosh sebelum Budi kaget | whoosh-fast-transition.mp3 (trim 0.7 dtk) |
| 44.30 | Pop saat "LAH, SERIUS? LANGSUNG KEBUKA?!" | pop-cartoon-bubble.mp3 (lebih keras) |
| 47.33 | Whoosh sebelum Click to Chat | whoosh-fast-transition.mp3 (trim 0.7 dtk) |
| 47.40 | Judul CLICK TO CHAT muncul | pop-message-alert.mp3 |
| 51.98 | Whoosh sebelum CTA | whoosh-fast-transition.mp3 (trim 0.7 dtk) |
| 52.05 | Judul SAVE VIDEO INI muncul | pop-cartoon-bubble.mp3 |
| **52.15** | **NOTIF HANDPHONE di CTA** | **notif-positive.mp3 (trim 1.2 dtk)** |
| 56.48 | Whoosh sebelum penutup | whoosh-fast-transition.mp3 (trim 0.7 dtk) |
| 56.55 | Judul penutup muncul | pop-message-alert.mp3 |

Cue list lengkap: `cues.json`. Skrip mix: `mix-v3.sh` (ffmpeg; voice + SFX dicampur,
lalu loudnorm -16 LUFS / TP -4 dBFS).

Catatan penempatan notif HP: chat terbuka di frame 1150 (38,33 dtk) — sengaja dipilih di
jeda hening setelah kata "chat." (berakhir 38,16 dtk) dan sebelum "udah, sekarang..."
(39,00 dtk), supaya notif + ding terdengar bersih tanpa menutupi dialog. Notif di CTA
(52,15 dtk) jatuh 0,1 dtk setelah pop judul, di bawah awal kata "Makanya," — volume
0,45, tidak menutupi dialog.

## Pengukuran — MP4 FINAL (bukan WAV intermediate)
- Stereo: **-16,3 LUFS integrated, true peak -5,0 dBFS**
- Mono: **-16,3 LUFS integrated, true peak -5,0 dBFS**
- Target: -16 LUFS, true peak < -4 dBFS — tercapai.
- Cara: voice + SFX dicampur, lalu `loudnorm=I=-16:TP=-5:LRA=11:linear=true` (satu gain
  linear + limiter, tanpa ducking/kompresi lain). Catatan: percobaan pertama dengan TP=-4
  terukur -3,9 dBFS pada MP4 final (overshoot AAC ±0,1 dB) — diulang dengan TP=-5 dan
  mendarat -5,0 dBFS, integrated tetap -16,3 LUFS. Diukur dengan `ebur128=peak=true`
  pada `out/wa-tanpa-simpan-9x16-v3.mp4` (framelog=quiet), stereo dan mono.

## Verifikasi suara
- `silencedetect` pada `voiceover-60s.wav`: suara di 13 blok yang benar, hening hanya di
  lead-in, 14 jeda antar blok, dan ekor (58,55–60,00). Detail: `SCRIPT-V3-60s.md`.
- SFX tidak menutupi dialog (typing di 12% volume, whoosh/pop di bawah voice; notif +
  ding di jeda hening 38,33–39,00 dtk).

## 5 timestamp untuk cek pakai headphone
1. **25.1–33.3 dtk** — typing pelan di bawah suara Nagan saat mengetik wa.me + angka
   (paling berisiko menutupi dialog).
2. **38.3–39.0 dtk** — notif HP lalu ding saat chat terbuka (apakah notif terdengar jelas
   seperti bunyi HP, tidak terlalu keras/pelan?).
3. **44.3–45.0 dtk** — pop + "LAH, SERIUS? LANGSUNG KEBUKA?!" (transisi ke suara Budi).
4. **52.0–53.0 dtk** — pop + notif HP di CTA di bawah "Makanya, save video ini..."
   (apakah notif mengganggu kata "Makanya"?).
5. **36.3–36.7 dtk** — click saat tombol ditekut (apakah terdengar seperti ketukan?).
