# SCRIPT-V3-60s — "WA Tanpa Simpan Nomor" v3 (Nagan & Budi)

- Sumber suara: `~/workspace/user/files/ElevenLabs_2026-12-07T11_34_32_Ezan_-_Natural_pvc_s50_sim75_v4.mp3`
  (suara Ezan Natural, ElevenLabs; durasi asli 85,97 dtk, 44,1 kHz, 128 kbps).
- File ringkasan: `~/workspace/remotion/assets/voice-v3/voiceover-60s.mp3` — **durasi 60,00 dtk**
  (WAV master: `voiceover-60s.wav`, 48 kHz mono).
- Video v3: 1800 frame @ 30 fps = 60,0 dtk. Suara berakhir 58,39 dtk; ekor hening 58,55–60,00.
- **Tidak ada re-record, tidak ada perubahan kecepatan/pitch.** Semua potongan adalah irisan
  verbatim dari MP3 asli, disambung dengan concat (tanpa `adelay`/`amix`).
- Kecepatan: 0,00x — tidak ada speed-up sama sekali.

## Temuan penting dari analisis audio asli (wajib dibaca)

File MP3 asli **bukan** narasi 86 detik yang berurutan. Hasil faster-whisper
(model `small`, word-timestamps, transkrip lengkap di `whisper-v3.txt`) + `silencedetect`:

1. **Urutan blok di file asli teracak.** Urutan fisik: blok Nagan + tutorial (0–51 dtk),
   lalu blok Budi panik/ribet (51–73 dtk), lalu Budi kaget + penutup (73–86 dtk).
   Padahal label waktu yang ikut terucap membuktikan urutan yang dimaksud adalah:
   0–5 Budi panik → 6–11 Budi ribet → 12–17 Nagan datang → 18–45 tutorial →
   46–55 Budi terkejut → 56–60 closing/CTA.
2. **Enam label produksi ikut terucap** di file asli (bukan dialog, dibuang):
   "12-17 detik, Nagan datang." (0,00–2,84) · "18-45 detik, tutorial 3 langkah." (6,94–10,54) ·
   "0-5 detik, Budi panik." (51,72–53,90) · "6-11 detik, Budi makin ribet." (59,88–62,56) ·
   "46-55 detik, Budi terkejut." (73,10–76,18) · "56-60 detik, closing garis miring CTA." (79,28–83,48).
3. **Lima awalan nama pembicara ikut terucap** (label "Budi," / "Nagan," di awal kalimat, dibuang):
   "Budi," (54,22–54,56) · "Nagan," (3,28–3,70) · "Nagan," (11,06–11,38) ·
   "Nagan," (33,26–33,60) · "Budi," (62,92–63,24).
4. **Angka contoh TERVERIFIKASI dari audio** (Whisper word-timestamp): "6281234567890"
   diucapkan 23,36–28,34 dtk di file asli — cocok dengan contoh tertulis
   0812-3456-7890 → ganti 0 jadi 62. Bukan [belum terverifikasi] lagi.
5. Satu suara (Ezan) untuk kedua karakter — begitu yang Lady kirim; visual yang membedakan
   pembicara (warna/nama karakter di layar).

## Naskah bersih 60 detik (timestamp BARU, hasil ringkasan)

Tiap blok = irisan verbatim MP3 asli (kolom "asal" = detik di file asli).
Jeda antar blok 0,55 dtk; jeda dalam B2 0,30 dtk; lead-in 0,40 dtk.

| # | Baru (dtk) | Asal (dtk) | Pembicara | Teks yang diucapkan |
|---|---|---|---|---|
| 1 | 0,40–5,05 | 54,80–59,45 | Budi | Ya ampun, kontak hape gue penuh gara-gara nyimpan nomor penjual yang cuma di chat sekali. |
| 2 | 5,60–9,50 | 63,40–65,95 + 69,05–70,10 | Budi | Harus simpan nomor dulu, kasih nama. Ribet banget. |
| 3 | 10,05–12,60 | 70,30–72,85 | Budi | Lah, emang bisa chat tanpa simpan nomor? |
| 4 | 13,15–15,65 | 4,05–6,55 | Nagan | Eh, ngapain sih repot-repot disimpen? |
| 5 | 16,20–20,05 | 11,75–15,60 | Nagan | Bisa dong, nih, gue kasih tahu caranya. Gampang banget. |
| 6 | 20,60–23,30 | 15,85–18,55 | Nagan | Langkah 1, buka browser di hape kamu. |
| 7 | 23,85–34,60 | 18,85–29,60 | Nagan | Langkah 2, ketik link WA.me garis miring 6281234567890 di kolom pencarian. |
| 8 | 35,15–38,30 | 29,85–33,00 | Nagan | Langkah 3, ketuk tombol lanjutkan ke chat. |
| 9 | 38,85–43,75 | 33,95–38,85 | Nagan | Udah, sekarang kamu bisa langsung masuk ke chat WhatsApp tanpa perlu simpan nomor dulu. |
| 10 | 44,30–46,85 | 76,45–79,00 | Budi | Lah, serius, langsung kebuka gini? |
| 11 | 47,40–51,50 | 39,00–43,10 | Nagan | Iya dong, ini namanya fitur resmi WhatsApp, klik to chat. |
| 12 | 52,05–56,00 | 47,35–51,30 | Nagan | Makanya, save video ini buat nanti, biar nggak ribet lagi. |
| 13 | 56,55–58,55 | 83,80–85,80 | Budi | Wah, baru tahu gue. |

Kata kunci per blok (untuk teks kinetik): 1 KONTAK PENUH · 2 RIBET · 3 TANPA SIMPAN NOMOR? ·
4 NAGAN DATANG · 5 GAMPANG BANGET · 6 BUKA BROWSER · 7 wa.me/6281234567890 · 8 LANJUTKAN KE CHAT ·
9 CHAT KEBuka · 10 LANGSUNG KEBUKA?! · 11 CLICK TO CHAT · 12 SAVE VIDEO INI · 13 BARU TAHU GUE.

Jendela kata penting (timestamp baru, dari Whisper + offset blok):
- Angka "6281234567890" diucapkan 28,36–33,34 dtk (animasi ketik di mockup HP: 28,36–33,34).
- "ketuk tombol" 36,34–36,68 → ketuk visual ~36,4 dtk; chat terbuka 38,33 dtk (frame 1150,
  tepat setelah "chat." berakhir 38,16 dtk, di jeda hening sebelum blok 9 mulai 39,00 dtk).
- "klik to chat" 50,64–51,34 dtk.

## Kalimat yang DIBUANG dari versi 86 dtk

1. **Keenam label produksi** di atas (total ±18,6 dtk) — bukan dialog, tidak boleh terdengar penonton.
2. **Kelima awalan nama pembicara** ("Budi," / "Nagan,") — label naskah yang ikut terbaca TTS.
3. **Kalimat non-esensial: "Jadi kamu bisa chat seseorang tanpa harus menyimpan nomornya ke kontak."**
   (asal 43,28–47,14; ±4,15 dtk) — pengulangan manfaat Click to Chat; isinya sudah tercakup
   blok 11 ("ini namanya fitur resmi WhatsApp, klik to chat") + blok 9 ("tanpa perlu simpan
   nomor dulu"). Dihapus utuh di batas kalimat.
4. **Kalimat non-esensial: "Terus nanti kalau mau chat lagi, malah lupa nyimpennya dimana."**
   (asal 66,10–68,90; ±2,80 dtk) — pengulangan Budi ribet; blok 2 disingkat jadi
   "Harus simpan nomor dulu, kasih nama. Ribet banget." Dihapus utuh di batas kalimat.
5. **Jeda antar kalimat diperpendek** dari ±0,9–1,1 dtk (versi 72 dtk) menjadi 0,55 dtk
   (0,30 dtk di dalam blok 2). Tidak ada kata yang dipotong.
6. **Tidak ada** pemotongan ejaan nomor: "6281234567890" dipertahankan utuh 5 detik
   (28,36–33,34) karena itu isi tutorial yang paling harus jelas.

## Verifikasi potongan (jujur)

- Semua titik potong jatuh di jeda hening antar kalimat (dicek dari word-timestamps Whisper
  + peta energi per 0,2 dtk file asli). Tidak ada kata yang terpotong di tengah.
- `silencedetect` pada `voiceover-60s.wav` (noise=-35 dB, d=0,4): hening hanya di
  lead-in (0–0,56), 14 jeda antar blok (0,47–1,03 dtk), dan ekor (58,55–60,00).
  Tidak ada hening ≥0,4 dtk di dalam kalimat mana pun.
- **Perhatian — cacat dari build 72 dtk sebelumnya (sudah diperbaiki di sini):** build 72 dtk
  memakai `atrim + asetpts + adelay + amix` dan terbukti menggeser SEMUA blok ±0,55 dtk lebih
  awal (termasuk memendekkan total 72,0 → 71,4 dtk). Penyebab: kombinasi filter itu di
  ffmpeg 8.1.2 (tes kontrol: `adelay` saja + `amix` tepat 2,000 dtk; `atrim+asetpts+adelay+amix`
  kehilangan tepat 0,6 dtk). Build 60 dtk ini memakai **concat demuxer** (irisan file + hening),
  tanpa `adelay`/`amix` — hasil akhir tepat 60,000 dtk dan jeda terukur sesuai desain.
- Sisa keraguan: (a) Whisper salah dengar mungkin terjadi pada kata "hape" vs "HP" —
  ejaan layar memakai "HP" (baku v1/v2), suara tetap apa adanya;
  (b) "WA.me" diucapkan "WA dot me" — layar menampilkan "wa.me" tertulis yang benar;
  (c) tidak ada verifikasi pendengaran manusia atas file ini (tidak ada yang mendengarkan
  langsung) — verifikasi murni dari transkrip + peta energi + `silencedetect`.
- File 72 dtk lama (`voice-v3-clean-72s.wav`, `blocks.txt`, `filter.txt`) TIDAK dipakai lagi
  dan TIDAK dihapus (jejak audit); video v3 mengikuti voiceover 60 dtk ini.
