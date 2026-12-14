# KARTU GATE — best-turn-based-tactics-game-20261214-1600

Diisi SEBELUM satu baris kode ditulis (metric-first-win §2 + makefun-winner-patterns §1-6).
Sesi builder mulai pasca-open 2026-12-14T16:00Z (23:00 WIB). Repo dibuat pasca-open.

- Rank key: judge pairwise (Bradley-Terry win rate) atas dossier: contact sheet
  screenshot (cover 768x480) + outline source. Rubrik resmi 5 kriteria berurutan:
  1) tactics lengkap terlihat di screenshot (grid, unit move/range, turn order,
  musuh di map yang berakhir) 2) fun/depth: positioning, ability combo, terrain
  mengubah rencana 3) feel/polish: preview damage, turn resolve bersih, feedback
  miss+alasan 4) look/originality: grid terbaca, siluet kelas beda, overlay range
  tidak menutupi board 5) struktur source per file satu tugas.
- Gate: self-judge >= 80/100 lawan rubrik resmi + checklist kriteria-1 lengkap di
  cover + validitas gate (game_files, screenshots 3-4 <=256KiB sisi panjang <=1280
  sisi pendek >=480, dossier_matches, main.ts exit 0). Di bawah itu = latihan.
- Tempat berbayar: 50. Pot $104.30 saat cek 23:01 WIB, deadline 2026-12-15T16:00Z.
- Teknik: D (iterasi format vs rubrik judge) + skala konten prosedural.
- Fee: $0.50 USDC BELUM dibayar. Keputusan modal: TIDAK BAYAR. Aturan user: fee
  hanya kalau persen menang >= 99,99%; judge game tidak bisa dijamin segitu.
- Keputusan submit: **NO-GO submit apa pun grade lokalnya** (fee + aturan modal).
  Ini latihan asah skill take-all, BUKAN siap-submit. Jangan bundle/submit.

## Bedah pemenang tetangga (winner-patterns §1)

- Event tactics kemarin best-turn-based-tactics-game-20261213-1600: leaderboard
  publik diambil stream 14 Des ~23:05 WIB, hasilnya blind rounds: phase dev,
  scores_visible=false, placements_held=true, entries=[] (0 baris publik).
  Slug tactics 9-12 Des tidak ada / 0 baris. Jadi judge pemenang, rank 25, total
  entry, judul top 5, usage lines event tactics TIDAK tersedia publik — tidak
  dikarang.
- Patokan pengganti: bedah 8 event game final 13 Des 2026 (skill winner-patterns):
  judge pemenang 83,8-93,1%, rank 25 di 70,7-75,9%, entry kita dulu 32,5-54,6%
  rank 2.443-13.751. Usage lines pemenang 284-3.906 vs kita 1-14.
- Judul pemenang = daftar isi: arcade 240 waves/100 foe kinds/12 bosses/240
  medals/8-19 modes; farming 160 crops/156 upgrades/200 goals; point-and-click
  18 scenes/176 hotspots/120 puzzles. Isi kita dulu 10-30x lebih kecil.
- Target skala: minimal 1/3 pemenang tetangga dalam isi yang benar-benar bisa
  dimainkan + terlihat di cover/HUD, bukan angka tempelan.

## Enam konsep satu-aturan-dunia (self-judge terkalibrasi lawan pemenang)

Nilai 5 hanya kalau setara pemenang; isi 1/3 pemenang => depth maks 3.
Format: konsep — aturan dunia — perkiraan judge (alasan).

1. TIDEBELL TACTICS — tiap ronde penuh air pasang naik satu baris; dataran rendah
   banjir (lambat + luka), menara lonceng mendorong air mundur. Positioning =
   lomba ketinggian, terlihat langsung di screenshot (baris air + angka tinggi).
   Perkiraan 72-80: aturan mengubah keputusan tiap turn, isi prosedural besar,
   tapi art canvas 2D kalah dari pemenang ber-asset kaya. DIPILIH.
2. GRAVITY LEDGER — gravitasi berputar 90 derajat tiap ronde, unit jatuh ke sisi
   baru. Perkiraan 68-76: hook kuat, tapi pathfinding/animasi jatuh rawan bug
   dan screenshot sulit dibaca judge.
3. ECHO ORDERS — perintah ronde ini dieksekusi lagi ronde depan sebagai gema.
   Perkiraan 65-73: depth tinggi, keterbacaan screenshot rendah (kriteria-1).
4. ROOTLINE — unit hanya bisa menyerang lewat jaringan akar yang ditanam.
   Perkiraan 64-72: orisinal, tapi grid tempur terasa tidak langsung.
5. MIRROR COURT — papan cermin: gerakan di kiri terpantul jadi serangan di kanan.
   Perkiraan 63-71: puzzle-y, musuh/turn order kurang terasa.
6. ASH CLOCK — tiap kemampuan membakar satu petak map permanen. Perkiraan
   66-74: tekanan bagus, visual abu-abu monoton, risiko map habis tak adil.

## Konsep terpilih + target angka isi (nyata, bisa dimainkan, terlihat)

TIDEBELL TACTICS — outrun the rising flood, ring the bells, hold the high ground.
Judul entry: TIDEBELL TACTICS — outrun the rising flood, 24 maps, 12 classes,
36 abilities, 30 relics

Target isi dari tabel data prosedural (semua masuk engine, bukan tempelan):
- 24 maps: 12 campaign bernama berprogres + 12 skirmish/endless seed
- 12 kelas unit pemain+musuh, siluet/ikon beda, move/range/HP beda
- 36 abilities (3 per kelas): damage, heal, push, pull, shield, flood-ward, dsb
- 18 jenis musuh (12 kelas x varian elite/tideborn + boss lonceng)
- 8 terrain: plain, highland, forest, reef, bell tower, bridge, shallow, deep
- 30 relics draft antar-map (buff nyata: +move, anti-banjir, crit, heal ronde)
- 6 objective: rout, ring 2 bells, survive N rounds, escort, capture shrine, boss
- 4 modes: Campaign 12, Endless Tide, Skirmish (seed), Puzzle Bells
- Forecast damage + hit% + alasan miss, turn order strip, move/range overlay
  tembus pandang, HUD counter isi terbaca di 768px, akhir run jelas (menang/
  kalah + skor + relic draft).

Template dipakai ulang: pola dossier/main.ts kit + staging screenshot ?shot=
dari entry game sebelumnya (fondasi), aturan dunia + isi + engine tactics baru
ditulis di sesi ini, tidak copy file entry lama verbatim.

## Iterasi 3 ronde (diisi sesudah build)

- Ronde isi: v1 autoplay AI-vs-AI squad tenggelam 8/12 map campaign -> tuning
  damage pemain +2 / musuh -2 -> 11/24 map menang AI-vs-AI (awal menang, akhir
  keras, relic membantu manusia). Isi final 24 map/12 kelas/36 ability/30
  relic/18 foe/8 terrain/6 objective/4 mode, semua dari tabel data engine.
- Ronde screenshot: cover v1 header tumpang tindih + log keluar panel + overlay
  move menyatu warna banjir + musuh tinggal 1 -> perbaiki header, panel
  diperpanjang, overlay hijau, staging ronde 2 (4+ musuh terlihat), ambil ulang.
  Cover final 1280x800 189.568 byte, terbaca: grid, overlay move/range, turn
  order, forecast, counter isi, flood band h0.
- Ronde main/playtest: autoplay penuh map 0 menang ronde 3, 24 turn, 5 kill,
  skor 1450, 6/6 hidup; 24 map autoplay selesai semua (1411 turn total, tidak
  ada run menggantung); browser headless 4 shot 0 error, 20 request semua
  localhost, 0 network luar; main.ts exit 0, dossier.json tertulis.

## Grade lokal (diisi sesudah build, sebelum laporan)

- Self-judge terkalibrasi per kriteria resmi: 1) lengkap terlihat 18/20
  (grid/unit move+range/turn order/musuh/map berakhir semua di cover)
  2) fun/depth 16/20 (aturan banjir mengubah posisi tiap ronde, 36 ability
  combo push/pull/ward, terrain+ketinggian; isi ~1/3-1/2 pemenang tetangga)
  3) feel/polish 15/20 (forecast hit/dmg/crit+alasan, miss+alasan di log dan
  floater, turn resolve bersih; tanpa animasi gerak/suara)
  4) look/originality 14/20 (grid terbaca, siluet+glyph kelas beda, overlay
  tembus pandang; art canvas datar kalah asset pemenang)
  5) struktur 17/20 (data/engine/render/main terpisah satu tugas)
  Total 80/100, margin vs gate 80: 0 (tepat di gate). Perkiraan judge
  72-80%, sekitar garis rank-25 tetangga 70,7-75,9%, di bawah pemenang
  83,8-93,1% — jujur, bukan klaim menang.
- Playtest: lihat ronde main di atas (angka, bukan klaim).
- Keputusan akhir tetap: NO-GO submit (fee $0.50 tidak dibayar, aturan 99,99%).
