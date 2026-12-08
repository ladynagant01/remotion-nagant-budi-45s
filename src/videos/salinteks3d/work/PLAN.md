# PLAN — SalinTeksFoto3D (38 detik, Part 2, gaya 3D bridge)

Komposisi `SalinTeksFoto3D`, 1080x1920, 30fps, 1140 frame. Naskah + voiceover
dipakai ulang dari versi 2D (`assets/voice-salinteks/`). **Durasi berubah 45 → 38
detik saat VO diganti edge-tts → ElevenLabs (2026-12-09 01:21 WIB); semua frame
di bawah mengikuti `src/salinTeksData.ts` (VO ElevenLabs).** Visual baru: kartu
Nagan & Budi di ruang malam (kit bridge, night-lantern rig:
lampu praktis hangat sebagai key, moonlight dingin sebagai fill, grade
indigo-teal seperti v3). Satu shot per baris dialog (10 baris). Semua reaksi
visual mendarat 0–3 frame SEBELUM kata yang dimaksud.

## Dream-loop target (dikunci sebelum coding)
Satu frame target yang harus dicapai render: **ruangan malam yang hangat tapi
gelap** — dinding indigo, jendela bulan di kiri, lampu kuning di kanan sebagai
pool cahaya di lantai, karpet kecil di bawah karakter (bukan mendominasi frame),
meja kayu kanan dengan HP bercahaya sebagai pusat tutorial, Nagan & Budi
terpisah jelas dari background gelap (rim/separasi, bukan hitam menyatu hitam),
DOF memisahkan background di close-up. Baseline: still 15 detik
(`~/workspace/shorts/nagan-budi-bridge/contact-final.jpg`). Cacat yang
diperbaiki dari test 15 detik: karpet sudah dikecilkan (r 1.05 — r 1.4 di
stills QA s3d-300 masih mendominasi sepertiga bawah frame), strip jendela
cokelat sudah digeser keluar frame (jendela x -3.9..-2.5), meja HP sudah masuk
frame di shot insert. **QA round 1 (2026-12-09 01:05–01:13 WIB):** s3d-70 hook MCU
cocok dengan target t1s; s3d-300 two-shot cocok dengan t14s tapi meja HP tidak
kelihatan (frame two-shot look x -0.5 tidak mencapai x 1.75) → percobaan pertama
pan S3c ke look x 0.9 GAGAL (s3d-370: Nagan keluar frame, Budi terpotong di tepi
kanan, meja kecil di kiri) → pull back wide S3c fov 52 masih memotong Nagan di
tepi kanan (s3d-370 round 2: badan karakter 1,3 m — hitung dari tepi badan, bukan
titik tengah) → fov 58, pos [0.1,1.7,-5.6], look [0.1,1.1,0.6] (rentang -1,6..2,15);
karpet dikecilkan lagi r 1.4 → 1.05 (di s3d-300 lama masih mendominasi sepertiga
bawah frame).

## Shot plan (1 baris per shot)

| # | Frame | Kata (anchor) | Setting / cahaya | Kamera | Pose / ekspresi | SFX cue (sudah di mix) |
|---|---|---|---|---|---|---|
| 1 | 0–133 | Budi "Capek" f0, "Foto" f26, "satu-satu" f87 | Malam, lampu hangat | MCU Budi, push-in, punch di "banget" f12, fov 38, roll -0.02 | Budi panic + handsFace, tilt -3 | typing 0.30 dtk |
| 2 | 133–228 | Budi "Setengah" f130, "baru" f164, "halaman" f184 | Malam | MS Budi, push-in, fov 40 | Budi nervous → pained + handsFace di "baru" f164 | typing berlanjut |
| 3 | 228–352 | Nagan masuk f222 (60 f, profil → depan + wave f282–330); "Ngapain" f225, "HP" f270, "tulisannya" f306 | Malam | Two-shot fov 44 → 43, glide f258, **pull back ke wide f306–336 (S3c, fov 58, pos [0.1,1.7,-5.6])** — frame two-shot tidak muat meja (x 1.75); wide menampung Budi + Nagan + meja HP sekaligus (hitung dari tepi badan, bukan titik tengah: badan Nagan 1,3 m, tepi kiri x -1,6; tepi kanan meja x 2,15) | Nagan march profil → smile + wave; Budi relief, menoleh ke Nagan | whoosh 7.44 dtk |
| 4 | 352–507 | Nagan "Satu" f352, "Google" f395, "ketuk" f443, "Lens" f463 | Malam | Two-shot f352 → glide ke phone insert f404 (Lens −59 f, dur 30), fov 38 | Nagan point, Budi mendengarkan | pop 17.46 dtk, tap ring f460–480 |
| 5 | 507–647 | Nagan "Tiga" f505, "blok" f527, "Salin" f557, "tempel" f577, "Beres" f599 | Malam | Phone insert f507 → pull back two-shot f588 (Beres −11 f, dur 30) | Nagan point → happy; Budi menoleh | pop 17.46 (blok), ding 18.51 (Salin), klik 19.21 (tempel) |
| 6 | 647–725 | Budi "Lah" f647 | Malam | Budi CU shock, push-in punch f647, fov 38, roll -0.02 | Budi shock + handsFace, tilt -2 | — |
| 7 | 725–848 | Nagan "iPhone" f725, "tekan" f759, "Live" f800, "Text" f807 | Malam | Two-shot f725 → glide ke phone Live Text f757 (Live −43 f, dur 28) | Nagan point, senyum; Budi mendengarkan | — |
| 8 | 848–932 | Nagan "Cek" f846, "angkanya" f860, "salah" f884 | Malam | Phone check f848 → pull back two-shot f872 (salah −12 f, dur 28) | Nagan calm point; Budi menoleh | — |
| 9 | 932–1044 | Budi "Gue" f930, "Wah" f973, "langsung" f982, "kesalin" f992 | Malam | Two-shot, fov 43 | Budi grin (akhirnya bisa), Nagan happy | pop-message 33.03 dtk |
| 10 | 1044–1140 | Nagan "Coba" f1041, "tag" f1069, "manual" f1104 | Malam | Two-shot CTA, hold ke akhir, fov 43 | Keduanya smile/grin, hadap kamera | — |

## Layar HP (CanvasTexture 512x1024, digambar per state — bukan per frame)

| State | Frame aktif | Isi layar (font besar, harus terbaca di still) |
|---|---|---|
| photo | 0–441 | Foto catatan belanja: BELANJA / Beras 5 kg / Gula 2 kg / Kopi 1 bungkus / TOTAL Rp 87.500 (kertas krem) |
| lens | 441–525 | Foto + chip hijau "Lens" + bracket sudut (mode Lens aktif) |
| select | 525–555 | Foto + blok kuning di semua baris teks + handle seleksi |
| salin | 555–575 | Foto terblok + tombol biru "Salin" + toast "✓ Teks disalin!" |
| paste | 575–727, 932–1140 | Chat WA: bubble hijau berisi teks belanja yang ditempel + "✓ Ditempel" |
| livetext | 727–848 | Foto iPhone + pill "Salin \| Pilih Semua" (Live Text) |
| check | 848–932 | Chat: baris TOTAL ber-highlight kuning + "✓ Angkanya cocok" |

Tap ring (fxRing, 20 frame): Lens f460–480, Salin f554–574 — di atas HP (1.75, 0.68, 1.35).

## Kamera & DOF (angka dari story.ts 60 detik, dipakai ulang)

- Hook MCU fov 38 / MS fov 40 / two-shot fov 43–44 / phone insert fov 38.
- Kamera insert HP: pos [1.75, 1.25, 0.65], look [1.75, 0.62, 1.35] (dari atas-depan ~42°).
- DOF: MCU 12 / MS 8 / two-shot 6 / phone insert 4 (fokus layar HP) / shock CU 10.
- Semua hold creeping push-in (tidak ada hold statis ≥4 frame); hard cut hanya di
  pergantian shot; glide smootherstep 18–40 f.

## Catatan teknis

- Base: copy folder `naganbudi` repo main (60 detik, sudah berisi mesin layar HP
  dinamis + perbaikan jendela + fxRing) — bukan template kit mentah, karena
  toon.ts/cast.ts di sana sudah berisi outfit Nagan & Budi.
- `remotion.config.ts` clone memaksa `swangle` — render Colab GPU memakai flag
  `--gl angle` di notebook (override config), BUKAN swangle.
- Render: TIDAK ada render penuh di VM (larangan Lady). QA hanya stills
  (`scripts/nb-stills-3d.mjs`), maks ~10 frame. Render penuh di Colab GPU,
  3 chunk + gabung ffmpeg + mux final mix.
- **VO baru 38 detik (bukan 45):** notebook GPU `colab/Render_SalinTeksFoto3D_45s_GPU.ipynb`
  masih tertulis TOTAL_FRAMES 1350 + 3×450 chunk — HARUS di-update sebelum render:
  TOTAL_FRAMES 1140, chunk mis. 3×380 (0–379 / 380–759 / 760–1139). `AUDIO` TIDAK
  berubah: nama file `final-mix-45s.mp3` dipertahankan dan isinya sudah mix
  ElevenLabs baru (-17,3 LUFS). Cek juga angka 1350 lain di notebook.

## Re-timing ke VO ElevenLabs Lady (SELESAI — SISA: notebook cell 2)

**Status 2026-12-09 01:40 WIB: VO ElevenLabs SELESAI dan TER-PUSH (GitHub `ec6fd03`,
lokal `98fd862`).** Suara BUKAN Ezan + Bilqis — API menolak keduanya
`402 paid_plan_required` ("Free users cannot use library voices via the API");
yang dipakai suara premade Inggris **Budi = Liam, Nagan = Jessica**
(pelafalan Indonesia benar via `eleven_multilingual_v2`, tapi aksen dasar Inggris —
Lady harus dengarkan dan nilai). Jalan kembali ke Ezan/Bilqis: generate MP3 di
website ElevenLabs (boleh di paket gratis, seperti v3) lalu kirim file, atau
upgrade paket. VO 37,30 dtk ucapan + jeda 1,002 dtk = **38,00 dtk**; durasi video
38 detik (1140 frame), tidak dipaksakan ke 45 dtk. Nama file
`voiceover-45s.mp3`/`final-mix-45s.mp3` dipertahankan supaya path audio di notebook
tidak berubah. Final mix **-17,3 LUFS / TP -4,1 dBFS** (target -16 tidak tercapai
tanpa merusak suara; platform menormalisasi). SFX 6 cue dijangkar ulang: typing
0,30 · whoosh 7,44 · pop 17,46 · ding 18,51 · klik 19,21 · pop-message 33,03 dtk.
File edge-tts lama disimpan sebagai backup `*-edge-tts.*`. QA subagent VO: tsc
bersih, still f415 + f1125 (versi 2D) terbaca tanpa overflow. Audio belum didengar
manusia.

**Yang terjadi saat data baru masuk (2026-12-09 01:28 WIB) — dan yang diperbaiki:**
- `TOTAL` mengikuti otomatis: 1350 → **1140 frame** (`SALIN_DURATION × 30`);
  komposisi terdaftar sebagai 1140 frame, `tsc` bersih. Batas shot, kamera,
  DOF, layar HP, ekspresi mengikuti `lineStart()`/`wordFrame()`/`wordSec()`.
- **Bug yang ketahuan:** `word()` di `story.ts` cocok persis dengan teks kata —
  Whisper baru menempelkan tanda baca ("Lens.", "Salin,", "Beres!", "Wah,") dan
  render still GAGAL (throw). Diperbaiki: pencocokan kini huruf-kecil + buang
  tanda baca (`norm()`), jadi transkripsi Whisper lama maupun baru sama-sama jalan.
- **Offset glide yang pecah di durasi baru (diperbaiki, kini berjangkar kata,
  bukan awal baris):** S3c +48 → +24 (glide wide sempat terpotong pergantian shot);
  S4b `lineStart(4)+114` → `wordFrame(4,"Lens") − 59` (glide lama mulai SETELAH kata
  Lens); S5b `lineStart(5)+149` → `wordFrame(5,"Beres") − 11` (key lama jatuh DI
  LUAR shot 5); S7b → `wordFrame(7,"Live") − 43`; S8b → `wordFrame(8,"salah") − 12`.
  Aturan baru: glide insert/pull-back SELALU berjangkar kata yang dilayaninya.
- Satu-satunya pergeseran vs literal lama: grin Budi shot 9 mendarat 1 frame
  lebih lambat (f1166 bukan f1165 di timing lama — tidak relevan lagi di 38 dtk).

**SISA (di luar commit ini):**
1. Notebook Colab GPU: update cell 2 (`TOTAL_FRAMES` 1140, chunk disesuaikan mis.
   3×380: 0–379 / 380–759 / 760–1139; `AUDIO` tidak berubah — nama file
   `final-mix-45s.mp3` dipertahankan, isinya sudah mix ElevenLabs baru). Cek juga
   angka 1350 lain di notebook (mis. teks estimasi probe). Nama file notebook
   dipertahankan ("45s" = nama proyek Part 2).
