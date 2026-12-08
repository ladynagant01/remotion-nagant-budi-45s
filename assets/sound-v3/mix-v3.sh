#!/bin/bash
# Mix voiceover 60s + SFX untuk WaTanpaSimpanV3 — target -16 LUFS, true peak < -4 dBFS.
# Dijalankan setelah render video bisu selesai.
# PERINGATAN (temuan v3): JANGAN pakai pola atrim+asetpts+adelay+amix dalam satu graph —
# di ffmpeg 8.1.2 pola itu terbukti menghilangkan delay (semua blok bergeser -0,55 dtk).
# Di sini: trim/loop dibuat dulu sebagai FILE terpisah, lalu mix hanya memakai
# volume+adelay (pola v2 yang sudah terverifikasi benar). Typing di-loop dengan
# -stream_loop (bukan filter aloop — aloop v2 macet, CPU 99% tak pernah EOF).
set -e
cd ~/workspace/remotion
V=assets/voice-v3
S=assets/sfx-v3
W=assets/sound-v3/work
mkdir -p "$W"

# 0) Pre-trim: notif (2.80 dtk -> 1.2 dtk) + ding (2.27 dtk -> 1.2 dtk), fade-out pendek.
#    Notif utuh 2.8 dtk akan menutupi dialog berikutnya; 1.2 dtk cukup untuk bunyi notif HP.
ffmpeg -y -v error -i "$S/notif-positive.mp3" -af "atrim=0:1.2,afade=t=out:st=0.9:d=0.3,aresample=48000" "$W/notif-trim.wav"
ffmpeg -y -v error -i "$S/ding-game-reveal.mp3" -af "atrim=0:1.2,afade=t=out:st=0.9:d=0.3,aresample=48000" "$W/ding-trim.wav"
# 0b) Pre-loop typing deterministik: file 4.50 dtk -> loop 2x (=9.01 dtk) -> potong 8.24 dtk.
ffmpeg -y -v error -stream_loop 1 -i "$S/typing-smartphone.mp3" -t 8.24 -ar 48000 -ac 1 "$W/typing-loop.wav"

# 1) Voice track: voiceover-60s.mp3 (ringkasan 60.00 dtk, suara Ezan Natural), stereo.
ffmpeg -y -v error -i "$V/voiceover-60s.mp3" \
  -af "aresample=48000,pan=stereo|c0=c0|c1=c0,apad,atrim=0:60" "$W/voice.wav"

# 2) SFX track, dicampur per KELOMPOK kecil (bukan 30 input sekaligus).
#    DUA temuan ffmpeg 8.1.2 (terbukti dengan tes kontrol):
#    (a) SATU input dipakai beberapa cabang adelay + amix = macet selamanya
#        (CPU 99%, file berhenti ~0,4 dtk sebelum cabang terakhir berakhir,
#        SIGTERM diabaikan — hanya SIGKILL yang mematikan; tes 2 cabang:
#        input sama -> EXIT 137/macet, input terpisah -> EXIT 0/60 dtk penuh).
#    (b) amix=inputs=30 (7 file dipakai ulang 30 cabang) juga macet dengan gejala sama.
#    Maka: SETIAP cue memakai -i sendiri (tidak ada input yang dipakai ulang),
#    kelompok kecil (<=7 input per amix), dan timeout -k supaya macet langsung di-kill.
#    Pola atrim+asetpts+adelay+amix juga dilarang (temuan voiceover 72 dtk).
timeout -k 5 120 ffmpeg -y -v error \
  -i "$S/pop-message-alert.mp3" -i "$S/pop-cartoon-bubble.mp3" \
  -i "$S/pop-message-alert.mp3" -i "$S/pop-cartoon-bubble.mp3" \
  -i "$S/pop-message-alert.mp3" -i "$S/pop-cartoon-bubble.mp3" \
  -i "$S/pop-message-alert.mp3" \
  -filter_complex "\
[0:a]volume=0.50,adelay=0:all=1[p0];\
[1:a]volume=0.50,adelay=5600:all=1[p1];\
[2:a]volume=0.50,adelay=10050:all=1[p2];\
[3:a]volume=0.50,adelay=13150:all=1[p3];\
[4:a]volume=0.50,adelay=16200:all=1[p4];\
[5:a]volume=0.50,adelay=20600:all=1[p5];\
[6:a]volume=0.50,adelay=23850:all=1[p6];\
[p0][p1][p2][p3][p4][p5][p6]amix=inputs=7:normalize=0,apad,atrim=0:60,aresample=48000,pan=stereo|c0=c0|c1=c0" \
  "$W/pops1.wav"
timeout -k 5 120 ffmpeg -y -v error \
  -i "$S/pop-cartoon-bubble.mp3" -i "$S/pop-message-alert.mp3" \
  -i "$S/pop-cartoon-bubble.mp3" -i "$S/pop-message-alert.mp3" \
  -i "$S/pop-cartoon-bubble.mp3" -i "$S/pop-message-alert.mp3" \
  -filter_complex "\
[0:a]volume=0.50,adelay=35150:all=1[p7];\
[1:a]volume=0.50,adelay=38850:all=1[p8];\
[2:a]volume=0.70,adelay=44300:all=1[p9];\
[3:a]volume=0.50,adelay=47400:all=1[p10];\
[4:a]volume=0.50,adelay=52050:all=1[p11];\
[5:a]volume=0.50,adelay=56550:all=1[p12];\
[p7][p8][p9][p10][p11][p12]amix=inputs=6:normalize=0,apad,atrim=0:60,aresample=48000,pan=stereo|c0=c0|c1=c0" \
  "$W/pops2.wav"
timeout -k 5 120 ffmpeg -y -v error \
  -i "$S/whoosh-fast-transition.mp3" -i "$S/whoosh-fast-transition.mp3" \
  -i "$S/whoosh-fast-transition.mp3" -i "$S/whoosh-fast-transition.mp3" \
  -i "$S/whoosh-fast-transition.mp3" -i "$S/whoosh-fast-transition.mp3" \
  -filter_complex "\
[0:a]atrim=0:0.7,afade=t=out:st=0.4:d=0.3,volume=0.28,adelay=5530:all=1[w0];\
[1:a]atrim=0:0.7,afade=t=out:st=0.4:d=0.3,volume=0.28,adelay=9980:all=1[w1];\
[2:a]atrim=0:0.7,afade=t=out:st=0.4:d=0.3,volume=0.28,adelay=13080:all=1[w2];\
[3:a]atrim=0:0.7,afade=t=out:st=0.4:d=0.3,volume=0.28,adelay=16130:all=1[w3];\
[4:a]atrim=0:0.7,afade=t=out:st=0.4:d=0.3,volume=0.28,adelay=20530:all=1[w4];\
[5:a]atrim=0:0.7,afade=t=out:st=0.4:d=0.3,volume=0.28,adelay=23780:all=1[w5];\
[w0][w1][w2][w3][w4][w5]amix=inputs=6:normalize=0,apad,atrim=0:60,aresample=48000,pan=stereo|c0=c0|c1=c0" \
  "$W/whoosh1.wav"
timeout -k 5 120 ffmpeg -y -v error \
  -i "$S/whoosh-fast-transition.mp3" -i "$S/whoosh-fast-transition.mp3" \
  -i "$S/whoosh-fast-transition.mp3" -i "$S/whoosh-fast-transition.mp3" \
  -i "$S/whoosh-fast-transition.mp3" -i "$S/whoosh-fast-transition.mp3" \
  -filter_complex "\
[0:a]atrim=0:0.7,afade=t=out:st=0.4:d=0.3,volume=0.28,adelay=35080:all=1[w6];\
[1:a]atrim=0:0.7,afade=t=out:st=0.4:d=0.3,volume=0.28,adelay=38780:all=1[w7];\
[2:a]atrim=0:0.7,afade=t=out:st=0.4:d=0.3,volume=0.28,adelay=44230:all=1[w8];\
[3:a]atrim=0:0.7,afade=t=out:st=0.4:d=0.3,volume=0.28,adelay=47330:all=1[w9];\
[4:a]atrim=0:0.7,afade=t=out:st=0.4:d=0.3,volume=0.28,adelay=51980:all=1[w10];\
[5:a]atrim=0:0.7,afade=t=out:st=0.4:d=0.3,volume=0.28,adelay=56480:all=1[w11];\
[w6][w7][w8][w9][w10][w11]amix=inputs=6:normalize=0,apad,atrim=0:60,aresample=48000,pan=stereo|c0=c0|c1=c0" \
  "$W/whoosh2.wav"
timeout -k 5 120 ffmpeg -y -v error \
  -i "$W/typing-loop.wav" -i "$S/click-classic.mp3" \
  -i "$W/notif-trim.wav" -i "$W/ding-trim.wav" -i "$W/notif-trim.wav" \
  -filter_complex "\
[0:a]volume=0.12,adelay=25100:all=1[ty];\
[1:a]volume=0.60,adelay=36340:all=1[cl];\
[2:a]volume=0.50,adelay=38350:all=1[nt1];\
[3:a]volume=0.55,adelay=38650:all=1[dg];\
[4:a]volume=0.45,adelay=52150:all=1[nt2];\
[ty][cl][nt1][dg][nt2]amix=inputs=5:normalize=0,apad,atrim=0:60,aresample=48000,pan=stereo|c0=c0|c1=c0" \
  "$W/misc.wav"
timeout -k 5 120 ffmpeg -y -v error \
  -i "$W/pops1.wav" -i "$W/pops2.wav" -i "$W/whoosh1.wav" -i "$W/whoosh2.wav" -i "$W/misc.wav" \
  -filter_complex "[0:a][1:a][2:a][3:a][4:a]amix=inputs=5:normalize=0,apad,atrim=0:60,aresample=48000,pan=stereo|c0=c0|c1=c0" \
  "$W/sfx.wav"

# 3) Gabung voice + SFX, loudnorm ke -16 LUFS / TP -5 dBFS.
#    (TP=-4 diukur -3,9 dBFS pada MP4 final — overshoot AAC ~0,1 dB; TP=-5 memberi
#    margin sehingga hasil akhir mendarat < -4 dBFS. v2 mendarat -4,7 dBFS dengan cara ini.)
timeout -k 5 300 ffmpeg -y -v error -i "$W/voice.wav" -i "$W/sfx.wav" \
  -filter_complex "[0:a][1:a]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-5:LRA=11:linear=true" \
  "$W/mixed.wav"

# 4) Final: video bisu (sudah CRF 16) + audio campuran. Video di-copy, tidak di-encode ulang.
timeout -k 5 300 ffmpeg -y -v error -i out/wa-tanpa-simpan-9x16-v3-silent.mp4 -i "$W/mixed.wav" \
  -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart \
  out/wa-tanpa-simpan-9x16-v3.mp4
cp out/wa-tanpa-simpan-9x16-v3.mp4 ~/workspace/clips/wa-tanpa-simpan-9x16-60s-v3.mp4

echo "=== FINAL ==="
ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,duration,bit_rate -show_entries format=duration,size -of default=noprint_wrappers=1 out/wa-tanpa-simpan-9x16-v3.mp4
echo "=== LOUDNESS stereo ==="
ffmpeg -nostats -i out/wa-tanpa-simpan-9x16-v3.mp4 -af ebur128=peak=true -f null - 2>&1 | tail -12
echo "=== LOUDNESS mono ==="
ffmpeg -nostats -i out/wa-tanpa-simpan-9x16-v3.mp4 -ac 1 -af ebur128=peak=true -f null - 2>&1 | tail -12
