# Polish Bridge — SalinTeksFoto3D vs Video WA 60 dtk

Analisis read-only 2026-12-09 19:30 WIB. Video contoh: WA bridge 60 dtk
(`user/media_library/video/83/836828a89af9b8850c13b728d2834a8c6be29e2d3db6505e5720cbd10ddffeb9.mp4`,
540x960, 60 dtk). Target: komposisi `SalinTeksFoto3D` (45 dtk, 1350 frame).

## 1. Apa yang membuat video WA terasa smooth

Dari contact sheet (12 frame) + kode referensi `~/workspace/remotion/src/videos/naganbudi/`:

1. **HP mengetik per karakter, sinkron dengan suara.** Layar HP digambar ulang
   TIAP FRAME selama insert (`drawPhone(f)` saat f 600–1170). Angka
   `6281234567890` muncul 1 per 1 selama f 851–1000 (persis saat Nagan
   menyebut angkanya), kursor berkedip tiap 15 frame. Setelah selesai ketik,
   tombol hijau "Lanjutkan ke Chat" muncul dan BERDENYUT (`pulse` sinus),
   lalu chat Penjual terbuka sebagai akibat (f 1150). Ada rantai
   sebab-akibat yang terlihat, bukan ganti gambar mendadak.
2. **Kamera selalu bergerak.** Setiap hold merayap masuk (push-in eksponensial
   `pushK`), ada "punch" kecil di kata kunci ("penuh", "serius"), glide
   antar-key pakai smootherstep 24–30 frame. Tidak ada satu detik pun kamera
   diam total.
3. **Reaksi mendarat 0–3 frame SEBELUM kata.** Ekspresi Budi (khawatir →
   shock mulut O → grin) dan Nagan (senyum → wave) berubah tepat sebelum kata
   yang dimaksud. Nagan walk-in 60 frame (march profil → hadap depan → wave).
4. **Framing rapat.** Two-shot fov 43, kamera z −4,7 — karakter mengisi ~50%
   tinggi frame. Insert HP mengisi ~70% tinggi frame; isi layar terbaca besar.
5. **SFX jatuh di momennya** (typing, whoosh masuk Nagan, pop, ding, click,
   notif) — sudah menyatu di final mix.

## 2. Apa yang membuat SalinTeksFoto3D kaku (dengan bukti)

Grammar kamera 3D ini IDENTIK dengan WA (glide smootherstep, pushK, dolly,
hard cut, `XFADE` kosong, `FLASH_AT` −1 di keduanya). Jadi kamera BUKAN
pembeda utama. Yang kaku:

1. **Layar HP beku.** `drawPhone` di `world.ts` hanya dipanggil saat STATE
   berubah (`if (ps !== this.phoneState)`): 7 state diskrit
   (photo → lens → select → salin → paste → livetext → check). Tidak ada
   animasi per frame: tidak ada ketik progresif, tidak ada kursor, tombol
   Salin statis, "✓ Teks disalin!" muncul instan. Shot 4, 5, 7, 8 (±21 dtk
   dari 45 dtk) adalah insert HP dengan layar diam — hanya creep kamera yang
   bergerak.
2. **Tanpa subtitle sama sekali.** `SalinTeksFoto3D.tsx` tidak punya overlay
   apa pun (dan tidak ada `<Audio>` — audio di-mux belakangan oleh notebook).
   Versi 2D punya sistem subtitle kinetik lengkap (GSAP `back.out(1.7)`,
   kata pop 2 frame sebelum terdengar). Di 3D, penonton hanya mendengar suara.
3. **Wide shot S3c terlalu lebar.** fov 58, z −5,6 — dipaksa memuat karakter
   + meja HP (rentang 3,75 m). Hasilnya di still `s3d-370`: Budi & Nagan
   kecil, dinding bata kosong besar di atas, lantai kosong besar di bawah.
   WA tidak pernah selebar ini; meja hanya muncul lewat insert.
4. **Insert HP terlalu longgar.** Still `s3d-660` (select) dan `s3d-790`
   (Live Text): HP hanya ~40% tinggi frame, dikelilingi meja cokelat kosong.
   Isi layar kecil dan jauh.
5. **Tap ring salah tempat & redup.** `cast.ts`: ring di (1,75, 0,68, 1,35),
   ukuran 0,16, billboard menghadap kamera — melayang di TENGAH HP. Padahal
   tombol Lens ada di bawah layar (canvas y 962) dan tombol Salin di
   (256, 823). Ring tidak pernah menyentuh tombol yang diketuk.
6. **Handle seleksi terbaca sebagai titik acak.** State `select` menggambar
   dua dot biru di (256,126) dan (256,734) — tengah atas dan tengah bawah
   layar. Di still `s3d-660` keduanya terlihat seperti titik biru nyasar,
   bukan handle di sudut blok seleksi.
7. **Budi statis.** Shot 1–2 (f 0–278, ±9 dtk) Budi hanya ganti ekspresi
   (shock → nervous → pained) tanpa idle bob, napas, atau gerakan kepala.
   SFX typing 0,30 dtk (CUES.md #1) tidak punya visual: HP di luar frame
   MCU, tangan Budi di wajah (`handsFace`).
8. **Budi tidak memegang HP.** HP adalah kartu di meja
   (`PHONE_AT` [1,75, 0,64, 1,35]) di semua shot. Pen API tidak punya prop
   "phone" — hanya `handsFace` dkk. (Catatan jujur: di video WA pun Budi
   tidak memegang HP; HP juga di meja. Yang membuat WA terasa "di tangan"
   adalah insert HP yang hidup + sinkron suara.)
9. **Transisi hard cut di semua pergantian shot.** Sama seperti WA, jadi ini
   bukan penyebab utama — tapi dikombinasi poin 1–7, cut terasa kasar karena
   tidak ada gerakan yang "membawa" mata penonton melewati cut.

## 3. Rencana polish (prioritas — dikerjakan setelah ada persetujuan)

**P0 — Subtitle kinetik (baru, belum ada).** Overlay HTML di
`SalinTeksFoto3D.tsx` dari `SALIN_WORDS`: Poppins Bold besar (±96 seperti
shot Godot v3, JANGAN kecil), kata aktif kuning, tiap kata pop
`back.out(1.7)` 2 frame sebelum terdengar, pola dari `SalinTeksFoto.tsx`.
Sinkron ±0,2 dtk.

**P0 — HP hidup per frame.** `world.ts`: `drawPhone(f)` tiap frame selama
insert (pola WA `naganbudi/world.ts`):
- state `paste`: teks ditempel muncul progresif per baris + kursor;
  state `select` → `salin`: tombol Salin berdenyut lalu press-scale saat
  tap (spring seperti `btnScale` di versi 2D);
- transisi antar-state dengan fade 6–8 frame, bukan swap instan;
- pindahkan tap ring ke koordinat tombol yang benar (Lens: bawah layar;
  Salin: (256, 823)) dan perkuat (lebih tebal + scale pulse);
- perbaiki handle seleksi ke sudut blok kuning, bukan tengah layar.

**P1 — Framing.** S3c dirapatkan (fov ±48, z ±−5,0): jangan paksa muat meja;
meja cukup muncul lewat insert. Insert HP didekatkan (kamera lebih rendah /
lebih dekat) supaya HP ±65–70% tinggi frame seperti WA.

**P1 — Budi memegang HP.** Tambah prop `phone` di `toon.ts` `bodyFront`
(HP tergambar di tangan Budi, miring) + pakai di shot 1, 2, 9. Ini gambar
baru, bukan animasi — risiko sedang. Fallback bila terlalu berisiko:
insert close-up "tangan + HP" di shot 9 (Budi coba sendiri).

**P1 — Karakter hidup.** Idle bob halus (sinus kecil) + tilt kepala dengan
ease saat mendengarkan; tangan Budi `handsFace` naik/turun dengan ease
(bukan swap instan). Nagan walk-in + wave sudah benar (60f, easeOut) —
jangan diubah, hanya pastikan blend ke Wave mulus.

**P2 — Detail.** SFX typing 0,30 dtk: tampilkan HP/keyboard di shot 1 atau
geser cue ke momen HP terlihat; verifikasi semua cue CUES.md terhadap
gerakan (ring, tombol, chat). Cek ulang `CUES.md` #3–#6 (pop 21,50 /
ding 23,00 / click 23,96 / pop-message 39,43) — sudah di final mix
(−16,2 LUFS), jangan ubah mix, hanya sinkron visualnya.

**P2 — QA.** TypeScript clean + `npx remotion compositions` (keduanya
1350 frame); stills 12 momen kunci dibaca; probe 2 segmen (walk-in Nagan
3–5 dtk + insert HP mengetik 3–5 dtk) untuk bukti kehalusan; notebook Colab
GPU diperbarui bila ada perubahan nama/chunk; commit lokal (JANGAN push).

## 4. Penilaian jujur

- **Bisa sehalus WA untuk:** gerakan kamera (grammar sudah sama), hidupnya
  insert HP, subtitle, sinkron SFX — semua bisa dicapai polish di atas.
  Bagian yang akan paling terasa: subtitle besar + HP mengetik + tap ring
  di tombol.
- **Batas yang tetap ada:** kartu bridge tidak bisa bergerak bebas seperti
  rig 3D — karakter tetap pose-swap + bob; "Budi memegang HP" butuh gambar
  baru; two-shot lebar tetap tidak bisa memuat meja + dua karakter tanpa
  mengecilkan mereka.
- **Perkiraan:** setelah polish, video akan terasa jauh lebih hidup dan
  mendekati WA — terutama insert HP dan close-up. Two-shot lebar tetap
  titik lemah dibanding WA.

## 5. Status eksekusi — SELESAI (disetujui Lady 2026-12-09 19:45 WIB, "Ya, lanjutkan polish-nya")

Polish P0–P2 dikerjakan 2026-12-09 19:45–20:25 WIB, commit lokal (JANGAN
push — parent yang push). Yang diubah:

- **P0 — subtitle kinetik:** `KineticSub3D` di `SalinTeksFoto3D.tsx` —
  Poppins Bold 88px, kata aktif kuning #facc15, pop `back.out(1.7)` 2 frame
  sebelum kata terdengar, jendela [line.start−0.1, line.end+0.3]. Putaran
  perbaikan: scrim pill gelap di belakang teks
  (`rgba(8,12,28,0.45)`, radius 28) karena teks putih di atas layar HP
  putih kontrasnya rendah (ditemukan di stills q-580/660/694, diperbaiki,
  diverifikasi di stills q-370/580/660/694).
- **P0 — HP hidup per frame:** `world.ts` `drawPhone(f)` redraw tiap
  frame + crossfade 6 frame antar-state; `noteCard` highlight baris
  progresif (8 frame/baris); `chatBase` tempel baris progresif + kursor
  berkedip; `lensBar` berdenyut dari f544, press f582–586; ripple di
  atas canvas HP tepat di tombol Lens (256,962) dan Salin (256,823);
  `selBox` outline + 4 handle sudut; tombol Salin press-dip f692–696,
  "✓ Teks disalin!" dari f700; pill Live Text pop f911; "✓ Angkanya
  cocok" dari f1040. Perbaikan putaran 2: toast "✓ Teks disalin!"
  dipindah y 920 → 740 karena tertutup setengah oleh pill subtitle
  (ditemukan di probe phone-t2.9, diverifikasi di still r-712).
- **P1 — framing rapat:** `story.ts` wide S3c fov 58→48, z −5.6→−5.0,
  recenter ke dua karakter; insert S4b/S5a/S7b/S8a lebih dekat
  (y 1.0, z 1.0, ~0.52 m dari layar; HP ~65–70% tinggi frame, dari ~40%).
  **P1 — prop phone:** `toon.ts` prop `"phone"` baru — Budi memegang HP
  di dada di shot 1, 2, 9 (shot 6 shock CU tetap `handsFace`).
  **P1 — idle bob:** `cast.ts` bob ±1 cm 0,3 Hz (Budi selalu; Nagan saat
  tidak berjalan, offset fase 1,3 dtk); tilt kepala via `blendAt` 0,3 dtk;
  wave Nagan ramp 12 frame. Tap ring 3D dihapus (ripple kini di canvas HP).
- **P2 — SFX-sinkron:** mix tidak diubah; 6 cue dicek terhadap visual
  baru dan semuanya mendarat tepat (ketik 0,30 dtk, whoosh 9,12 dtk,
  pop 21,50 dtk, ding 23,00 dtk, click 23,96 dtk, pop-message 39,43 dtk).

**QA (semua lolos):** `npx tsc --noEmit` bersih; `npx remotion
compositions` kedua komposisi 1350 frame; 14 stills polish (p-60 … p-1300)
dibaca dan lolos; 4 stills re-render q-370/580/660/694 lolos (scrim
berfungsi); 1 still r-712 lolos (toast terlihat penuh); 2 probe gerak
(`scripts/nb-probe-3d.mjs`, post off, scale 0.5, CRF 16):
walk-in f278–339 (62 frame, 152,6 dtk, 540×960 30fps) — Nagan masuk
mulus dari kanan → profil → hadap kamera + wave; phone f630–719
(90 frame, 184,6 dtk) — seleksi tumbuh baris demi baris, tombol Salin
muncul, subtitle sinkron kata demi kata.

**Penilaian jujur setelah polish:** insert HP dan close-up kini sudah
sangat dekat dengan rasa WA — layar hidup tiap frame, tombol berdenyut,
tap tepat di tombol, subtitle besar sinkron kata. Yang masih kurang vs
WA: (1) karakter tetap kartu pose-swap + bob — tidak ada gerakan badan
bebas seperti rig 3D; (2) two-shot lebar tetap titik lemah (meja + dua
karakter tidak muat tanpa mengecilkan mereka); (3) frame transisi
tengah-glide (mis. f920) sesekali kosong dinding — transient, wajar.
Bukan 100% sehalus WA, tapi lompatan terbesar dari versi kaku yang
ditolak Lady; layak render Colab dan dinilai dari video penuhnya.

**Notebook Colab:** tidak perlu diubah (composition id, 3×450 chunk,
output `out/salin-teks-3d-45s.mp4` tidak berubah; polish jalan dengan
default props). **Render lokal full 45 dtk tetap dilarang** (probe
~2,0–2,4 dtk/frame → full 1350 frame ≈ 45–55 menit di VM ini, dan
aturan Lady: render di Colab).
