# NEXT — Sunclaim

## MULA DI SINI
- **Langkah seterusnya: JG8b** bila `~/hackathon/entri/2026-codegeist-2026/bukti/sunclaim-jg8/catatan.txt` tiba (butir
  `k-f697a917`, sasaran Ahd 20 Dis 18:00 MYT; belum ada 19 Dis 15:00 UTC; potong Isn 21 Dis 12:00 → ➖ bersebab); sementara itu J5d
  selepas #8808/#8815 → JG13s → JG10a–c. ADR seterusnya = **0029**. Wakil terbuka juga: `k-be2cf455`, `k-aae2e3e0`, `k-a1930075`.
  JG8b ✅ nanti = baris `**Potential Impact**`/`**Technological Implementation**` About boleh menunjuk «Try your own installation».
- **JG7s ✅ 19 Dis** `a346d8d`: About kini berakhir `### Best Agents - Rovo/Assignable agents` (teks `## Bonus prize write-up`
  DIPINDAH sama tepat; bahagian asal KEKAL untuk helaian) + `### For judges: criteria and evidence` lima baris (Technological
  Implementation → ROUTING + TEST-RESULTS, Design → galeri 1 + 5, Potential Impact → galeri 4 + SOURCES, Innovation/Idea → galeri 8 +
  `docs/bukti/s1-tugasan/rest.md`, Presentation → video + laman + JUDGES; pautan `github.com/aimanmalib/sunclaim/blob/main/…`, tiada
  angka baharu, tiada tanda baca melekat pada URL). Diringkaskan: Challenges (buang «Confirmation before a write» — ada dalam
  write-up), Accomplishments, Learned, Next, Limits + pendua ejen dalam What it does / How we built it. **`semak_hantar` About = 1463
  patah (had 1500)**, GAGAL 0 · AMARAN 9 · LULUS 249. `tests/submission.test.ts` += `aboutProblems` (dua subseksyen terakhir, write-up
  = bahagiannya, lima kriteria tertib, fail pautan wujud): teks HEAD lama = MERAH («last subsections are What's next…, Limits»),
  sabotaj 5 jenis MERAH, baharu hijau; kiraan ujian kekal 224 (`semak-kiraan.mjs` setuju). Helaian dijana (hackathon `40acafee5`,
  `grep -c 'For judges: criteria and evidence' HANTAR.md` = 3). JG2s (e) Eligibility disemak semula: kekal ✅ (JG3 Cutoff D120).
  Gaya + `legasi semak --kandidat` LULUS.
- **Baiki gerbang 19 Dis** `70b1ff9`: Depot tsc merah `tests/submission.test.ts(26,26)` (`m[1]` = `string | undefined` di bawah
  `noUncheckedIndexedAccess`) → `const rel = m?.[1]`; tsc merah atas kod lama (stash), 0 selepas; vitest 224/224, i18n 263.
- **JG6 ✅ 19 Dis** `720a987`: `docs/gallery/01…08-*.png` = syot production `video/assets/shots/` 01/02/03/04/06/07/08/10 (DILIHAT
  satu-satu: tiada app lain dalam menu, tiada e-mel / avatar / jenama sebenar), dipad ke 3:2 putih 1920×1280, 108–283 KB;
  `docs/gallery/sources.json` + `scripts/jana-galeri.py` (Pillow, potong/pad sahaja). Had: Devpost help «JPG, PNG or GIF format, 5 MB
  max file size … 3:2 ratio» (spesifikasi thumbnail; galeri tiada spesifikasi) → ADR 0028. Admin (07) dipotong di atas jadual kerana
  tajuk «Manufacturer product warranty» berganda (`terms-tab.tsx:120` Heading + caption DynamicTable) — pembaikan = susulan. Kapsyen
  Rovo (08) menyebut chat dibuka dari work item lain. SUBMISSION `## Image gallery` = «N. `docs/gallery/…png` kapsyen», 1456 aksara
  (had item 1500). `tests/submission.test.ts`: fail wujud, 3:2 (IHDR), ≤ 5 MB, laluan `[\w-]+` (tolak `..`); sabotaj nama hilang,
  laluan `..`, tanpa laluan, 16:9 = MERAH, dipulihkan hijau. Helaian dijana (hackathon `6823507cc`, `grep -c docs/gallery/0` = 8).
  Butir wakil **`k-a1930075`** (`wakil:draf-borang`, `--lorong sunting`, draf 1355406, 8 imej + kapsyen, TANPA Submit, sasaran Isn 21
  Dis 12:00 MYT, bukti `bukti/sunclaim-galeri/catatan.txt`). Gaya + `legasi semak --kandidat` LULUS; pagar LULUS.
- **JG8a ✅ 19 Dis**: `tests/judge-own-installation.test.ts` (3 it, config sebenar `warranty-terms.json` + `report-parsing.json`, bukan
  fixture): `adminApi.saveInstallation` siri `JUDGE-INV-7731` (bukan siri contoh — diuji) inverter jenama terma pertama, pasang 2 tahun
  sebelum laporan → work item berlabel → panel `manufacturer_claim`, `product.endsOn` dikira dari `productMonths` config; sunting tarikh
  pasang 15 tahun → panel sama `out_of_warranty`, `product.status` expired; padam → `needs_information`. Sabotaj (a) `Register` tidak
  menulis rekod bila sunting, (b) panel cache keputusan setiap work item = kedua-dua MERAH «expected 'manufacturer_claim' to be
  'out_of_warranty'», dipulihkan hijau. Suite akar **224 / 27 fail** (README + SUBMISSION dikemas; `semak-kiraan.mjs` setuju).
  Butir wakil **`k-f697a917`** (`wakil:tangkap-skrin`, production sasateguh-dev, siri + teks sama dengan ujian, 3 syot + `catatan.txt`).
- **JG2s ✅ 19 Dis** `334190e`: SUBMISSION += `## Image gallery` (8 kapsyen tanpa laluan, dari syot production 01/02/03/04/06/07/08/10
  yang DILIHAT; kapsyen 1 = Manufacturer claim + tarikh tamat; JG6 menambah laluan fail), `## Start date` (11 December 2026, New —
  komit pertama `84aa1ef` 2026-12-11 01:42 UTC), `## Installation link` (pautan production dari `pautan-pasang.txt`, laluan memuat App
  ID; `sharing.png` = Distribution «Sharing with anyone», last deployed to production), `## Eligibility checkboxes` (empat `[x]`, teks
  sendiri — JG3 Cutoff ✅ D120 memilih SUBMISSION setiap repo). Ayat «filled in on the form…» dibuang. `tests/submission.test.ts`
  (2 it): lulus; sabotaj salinan `[x] Rules` → `[ ]` = MERAH «want four ticked boxes», dipulihkan hijau. Suite akar **221 / 26 fail**
  (README + SUBMISSION dikemas; `semak-kiraan.mjs` setuju). `hantar.json` += 4 item `teks[]` Sunclaim (had ikut item Cutoff yang sama:
  galeri 1500 aksara, Start date 200, pautan 2000, Eligibility 1000; os.replace; tidak dikomit di `~/hackathon` kerana fail itu sudah
  kotor dengan item sesi lain). `entri.py helaian` → komit hackathon `5c9adf3d0`: `grep -c '11 December 2026' HANTAR.md` = 2,
  `grep -c 'console/install'` = 2. `semak_hantar … --repo ~/sunclaim` **GAGAL 0 · AMARAN 9 · LULUS 249**; AMARAN baharu = P17 (HEAD
  satu komit docs di depan `v1.0.1`) — tag semula sekali selepas JG7s, bukan setiap komit teks. Gaya + `legasi semak --kandidat` LULUS.
- **J8 ✅ 19 Dis** `1aabbd0` + tag **`v1.0.1`** (anotasi, di origin): `semak_hantar 2026-codegeist-2026 --repo ~/sunclaim` rc 0
  **GAGAL 0 · AMARAN 8 · LANGKAU 4 · LULUS 199** (sebelum: AMARAN 9 / 198). Dibaiki: P17 (HEAD 1 komit kod di depan v1.0.0 →
  CHANGELOG 1.0.1 + tag), P19 tiga daripada empat (`docs/bukti/{e5,k0,k0c}/deploy.md` kini memetik ukuran kemudian: ejen 4/4
  `k-3779ff24`; Copy + tarikh zon `k-69c05423`; juri 5 min 55 s + ADR 0026). AMARAN kekal + sebab: `youtube:saluran` (saluran
  sandaran, akaun Sasa Teguh terkunci — pemilik), P10 PDF (J4 dek ➖), P15 anggaran juri (alat rumah, bukan pembina), P40 pesaing
  sampel (DATA rumah), P22 `logo.svg` (tanda tidak berubah sejak dibuat; proksi tarikh), P29 (ADR 0022: tulisan ejen perlu langkah
  orang = reka bentuk, «a person sends»), `syarat:dedah_ai` (lorong Submit). Tiada GAGAL item repo lain. Butir wakil Public video
  = **`k-42fa9b5e`** (sedia ada, Sel 22 Dis 04:00 MYT, bukti `"isUnlisted":false`) — tiada butir baharu. W1h semakan-selepas-suis
  belum berjalan (suis `site.publicAt` Sel 22 Dis 04:00 MYT). §6B: `pautan-pasang.txt` ada baris sunclaim (grep 1) ⇒ K2 tidak perlu.
  Gaya + `legasi semak --kandidat` LULUS 4 fail; pagar LULUS. Selepas J8: tiada ciri; hanya teks, pakej juri, pepijat.
- **J5d diputuskan 19 Dis** (Jawapan MESIN 08:16 UTC, ADR 0027): `CLAUDE.md` + `NEXT.md` KEKAL dijejak selama gerbang §5 menuntutnya;
  keluar dengan SATU arahan `bash scripts/nota-dalaman-keluar.sh` (salin ke `~/ops/autopilot/projek/sunclaim/nota-repo/`, symlink,
  `.git/info/exclude`, `git rm --cached`; tiada `--force`; undur `--undur`) — diuji dalam repo sementara (keluar, ulang = tiada apa,
  undur). JANGAN jalankan sebelum kerja **#8808** (gerbang §5 menerima nota di luar git) SIAP. Gerbang J1e kini lulus (#8802): J1e ✅,
  J4 ➖, `dek[]` tiada item Sunclaim = betul.
- J5 ✅ 19 Dis `d31bf18` `9763a49` (kecuali J5d): README «Judging quick start» baris 20 (P7 LULUS), status 16 Dis yang basi
  («hanya Needs information», 1 skop) diganti fakta 2.4.0 (5 tindakan, 3 skop, draf + Copy, halaman admin); dua tangkapan production
  (`docs/images/jira-panel-manufacturer-claim.png` = syot 01, `jira-agent-assigned.png` = syot 10) ganti dua imej 16 Dis (P22);
  README.ms sama. SECURITY · CONTRIBUTING · CODE_OF_CONDUCT · CHANGELOG 1.0.0 · templat isu/PR. Gaya + `legasi semak --kandidat`
  LULUS 6 fail. `gilap meta --tulis`: deskripsi + Website; topik dibaiki tangan (buang what/missing/routes/evidence; += atlassian-forge,
  rovo-agent, codegeist, solar-energy). `gilap readme` rc 0 ⚠1 (`dalaman` sahaja). RT-P13 `grep -c` = 0. Klon `git archive`:
  tsc 0, vitest 219/219 (25 fail), i18n 263 kunci, manifest sah, `forge lint` No issues → tag **`v1.0.0`** (anotasi, `9763a49`) di
  origin. P10 (PDF) kekal AMARAN: dek J4 ➖.
- L1 ✅ 19 Dis 07:45 UTC (langkau dengan bukti): `legasi kelas status` → `hk-2026-codegeist-2026-sunclaim: dilepaskan (direkod
  2026-12-14T01:02:24Z)`; entri `masuk`; `python3 -m hantar.awam --cuba 2026-codegeist-2026` rc 0, satu baris «tiada isyarat repo awam»,
  tiada `legasi_alat` bagi `~/sunclaim`.
- J1e ✅ 19 Dis 07:40 UTC: `hantar.json` (os.replace, inden asal 1, hanya dua item ditambah): `video[]` += `~/sunclaim/video/demo.mp4`
  (`had_saat` 300 = peraturan «less than five (5) minutes», `jana` `video/JANA.json`), `url[]` += `https://sunclaim.sasateguh.com`
  (3 s). `youtube[]` sudah ada `https://youtu.be/84P4x8PlpF0` (J3c). `dek[]` TIDAK ditambah: J4 dek dipotong (➖ N10). Item Cutoff /
  Linkproof, `demo.url`, `piawai` tidak disentuh. `semak_hantar 2026-codegeist-2026 --repo ~/sunclaim` rc 0 — **GAGAL 0 · AMARAN 9 ·
  LANGKAU 4 · LULUS 198**: `video:durasi` 102.8 s ≤ 295 s, V3–V5, V11 enjin sha `6402f99d` sepadan, V12 YouTube, `url` HTTP 200 0.1 s,
  `url:meta awam` rc 0, `juri_sebenar:video_bersuara` −19.8 dB. AMARAN Sunclaim = pelajaran README (P7, P10, P15, P19, P22, P29, P40) +
  `youtube:saluran` sandaran → J5/J8. Tiada GAGAL item repo lain.
- N10u ✅ 19 Dis `ea8eb25` `bcbe633` + rekod: (a) baris `sunclaim` pautan-pasang ✓ (b) production 2.4.0 + dev 3.6.0 Up-to-date ✓
  (c) `ukur-tapak.sh MSD` 10/10 = JUDGES, 4 keputusan berbeza EN + BM ✓ (d) `forge logs -e production` route-claim MC + IW,
  list-missing-evidence NI; ejen DEV 4/4 termasuk OOW ✓ → `docs/TEST-RESULTS.md` §Submission check. K2 TIDAK perlu (semua LULUS).
  Dapatan wakil `k-06963ad3` (`bukti/sunclaim-k0c/sekat-remove-sample.txt`): Remove sample di sasateguh-dev memadam 6 pemasangan,
  Jira enggan padam DEMO-8..12 (tiada DELETE_ISSUES) → panel R1 Needs information, tab tanpa jalan balik. Dibaiki ADR 0026:
  pemasangan kekal selagi work item contoh kekal + butang **Restore installations** (`restoreSample`). Deploy dev pertama GAGAL
  (bundle admin mengimport `@forge/api` melalui `sample.ts`) → `src/sample-restore.ts` tulen + `tests/frontend-bundle.test.ts`
  (merah atas kod lama). Ujian root 219/25. `k-06963ad3` KEKAL terbuka (lalai DEMO tidak boleh diuji selagi DEMO-8..12 wujud).
- K0d ✅ 19 Dis `8f1523d` `9cb3fa1`: punca diukur = bingkai Copy memuat (4 px = kandungan dengan butang tersembunyi) tetapi
  menyembunyikan butang sehingga teks panel tiba melalui Events API, dan meminta SEKALI. Kini butang muncul sebaik skrip jalan
  (label locales melalui `messagesFor`, kemudian locale Jira `view.getContext()`), minta teks setiap 500 ms ≤ 60 kali
  (`config/copy-frame.json`, `src/copy-frame/handshake.ts`), tekan sebelum teks = tunggu ≤ 3 s lalu mesej gagal sedia ada;
  `data-timing` pada `<body>` bingkai. Ukuran setempat `scripts/ukur-copy-frame.mjs` (Chromium + WebKit, jambatan tiruan):
  minta pertama hilang → lama TIDAK PERNAH muncul, baharu teks ±0.4–0.7 s selepas panel mendengar (`docs/bukti/k0d/`). ADR 0025.
  Ujian root 215/24 (SUBMISSION + README dikemas; gaya + legasi LULUS). Deploy dev 3.5.0 + production 2.3.0 Up-to-date.
  Wakil **`k-aae2e3e0`** (production: dialog → butang Copy berapa saat + `data-timing` + tampal, sasaran Ahd 20 Dis 18:00 MYT):
  butang masih > 3 s ⇒ N10u tambah ayat JUDGES «Copy appears a moment after the dialog opens».
- J3c ✅ 19 Dis: URL wakil `k-b73a5c81` = https://youtu.be/84P4x8PlpF0 (Unlisted, saluran sandaran Aiman Malib, sha `6402f99d` =
  `video/JANA.json`; `youtube[]` hantar.json sudah ditambah oleh `youtube_kunci siap`). Pautan «▶︎ video, 103 s» baris 8 README +
  README.ms; SUBMISSION §Video demo link. `semak_hantar` GAGAL 0. Butir wakil baharu **`k-42fa9b5e`**: tukar video Sunclaim ke Public
  Sel 22 Dis 04:00 MYT + simpan sumber halaman `"isUnlisted":false` (had Rab 23 Dis 02:00 MYT) — JANGAN hantar selagi Unlisted.
- K0c ✅ 19 Dis `3df7025` `05ab6cb` + rekod: 5 fail wakil `k-f419ff67` → `docs/bukti/juri-h1/` (sha256 = cap) + README; `docs/TEST-RESULTS.md`
  (J2 ✅: 5/5, ~5 min 55 s, sasaran 2 min tidak dipenuhi). JUDGES §3 / SUBMISSION §Testing / README: dua laluan panel; README.ms satu ayat
  BM. `projectsFrom` (projectTypeKey, panggilan carian sama, dikongsi skrip ukur) + `defaultProjectKey` → tab Sample data memilih projek
  software dahulu; teks bantuan EN/BM; ADR 0024. Ujian root 207 (klon `git archive`). Deploy dev 3.4.0 + production 2.2.0, install list
  Up-to-date ×3 (`docs/bukti/k0c/deploy.md`). Butir wakil **`k-06963ad3`** (Remove → lalai DEMO → Load → R1, sasaran Ahd 20 Dis 18:00
  MYT): lalai bukan software ATAU buka → keputusan > 60 s = baiki dalam N10u.
- J3b(2) ✅ 19 Dis `3434a10` `03517d1` `1f2a0ef` `26a44a2`: 11 syot production `k-f16bfe84` → `video/assets/shots/` (tanpa suntingan;
  `06-draft-hujung` tidak dipakai); SHOTS §Captures received (01 tiada «Still needed», 09 tanpa «Needs information»). Copy diukur
  wakil `k-69c05423`: LULUS (tampal = dialog, sha sama; bingkai Copy muncul ±12 s selepas dialog dibuka). Render Hyperframes di Depot
  sandbox melalui `berat --hanya sandbox --rangkaian` (bahan = index.html + assets + mp3, BUKAN di `~/.cache` — laluan larangan berat),
  111 s; `pakej video akhir` di hos (salin video) → `video/demo.mp4` 102.8 s, −16.5 LUFS, −3.2 dBTP, sha256 `6402f99d` (tidak dikomit,
  ADR 0023). `video/demo.srt` = `node scripts/sari-kata.mjs` (50 kiu dari klip kapsyen; ujian `tests/sari-kata.test.ts`). SUBMISSION
  189 → 204 ujian. `semak_hantar` V12 GAGAL hanya kerana tiada URL YouTube (butir `k-b73a5c81`). `k-3779ff24` ditutup.
- K0b ✅ 19 Dis: 9 fail wakil `k-3779ff24` dalam `docs/bukti/ejen/` (sha256 = cap PELAN) + `docs/bukti/ejen/README.md` (4/4 = JUDGES §3,
  dua dapatan); README teras: baris ejen dalam Measured, «Not yet measured» dibuang. `forge logs -e development --since 2d` =
  `route-claim` ×4 (MSD-30, MSD-31 ×2, MSD-32), `list-missing-evidence` MSD-33 `needs_information`, `lookup-installation` found, semua
  `ok:true` (`docs/bukti/ejen/forge-logs-development.txt`) → N10u (d) boleh memetik ini + `forge logs -e production --since 3d`.
  Dapatan: dua ejen «Sunclaim (Jira)» (PROD ungu; tiada kod; SHOTS diberi satu ayat); ejen tidak memos komen sendiri (Only visible to you
  + Draft comment; «yes» → kad Rovo «Please review») → SHOTS babak `rekod` + `11-comment.png`, SUBMISSION §What it does / §Main
  technology / §Bonus, JUDGES §4 (dua ayat di luar penanda; jadual tidak berubah), ADR 0022 `Refines: 0011, 0018`. Gaya + legasi +
  semak_hantar (GAGAL 0) lulus. Tiada deploy.
- K0 ✅ 19 Dis `59aca6a` `de382e8` `ac19473` `ba4044c`: bukti wakil `k-50d5b077` (5 fail, sha256 = cap PELAN) dalam `docs/bukti/teras/`
  + baris Measured (5/5 = JUDGES, Load sample 9.5 s); JUDGES §3 «View app actions → Sunclaim»; tarikh Sample data dalam zon admin
  (`dateInZone`, tiada zon = «… UTC»); butang **Copy** dalam dialog draf melalui `Frame` Custom UI `resources/copy-frame/` (bundle esbuild
  `scripts/bina-copy-frame.mjs`, dibina dalam `forge-deploy.sh`, tidak dikomit; Events API; Clipboard API → execCommand → mesej gagal),
  ADR 0021. Ujian root 201 (klon `git archive`). Deploy dev 3.3.0 + production (lihat `docs/bukti/k0/deploy.md`). Copy BELUM diukur di
  tapak: butir wakil **`k-69c05423`** (production, tekan Copy + tampal; admin tarikh zon; `bukti/sunclaim-k0/catatan.txt`, sasaran Ahd 20
  Dis 12:00 MYT). Gagal = pembina potongan seterusnya membaiki sebelum J3b render (potong skop: buang Frame, JUDGES «select the text and
  copy it», ADR menindih 0021).
- J3b(1) ✅ 19 Dis: `video/index.tmpl` 11 babak — babak teks (buka: petikan R4 + lukisan atap laman dengan retak dilukis; masalah:
  tiga penanggung + titik aksen; forge: empat modul; tutup: tanda SVG + nama + alamat) + 7 babak produk (bingkai pelayar, tajuk kiri,
  push-in / silang dua syot). Rupa = token laman, bukan tema dek (ADR 0020); Figtree + Geist Mono dibenam dari `video/assets/fonts/`
  (OFL). `index.html` + `.hyperframes/` diabaikan git. Semakan rupa = still Chromium dengan syot ganti (tidak dikomit; harness
  `video/work/semak/foto.py`, diabaikan git — `seek()` mesti dibungkus `{ …; }` atau Playwright tergantung mensiri timeline).
- J7 ✅ 19 Dis: `docs/SUBMISSION.md` (semua medan borang, EN; About 1412 patah; Testing 229; bonus 222; Forge 164; pitch 188 aksara;
  angka = 189 ujian root, 82 enjin/pembaca/pek) — `gilap sumbang --gaya` lulus, `legasi semak --ciptaan hk-2026-codegeist-2026-sunclaim`
  LULUS. 9 item `teks[]` Sunclaim dalam `hantar.json` (os.replace; item Cutoff/Linkproof tidak disentuh). Pautan video + pautan pasang +
  galeri diisi lorong Submit dari filem akhir / `pautan-pasang.txt` (sengaja tiada dalam repo). Medan AI kekal «ElevenLabs» kerana
  narasi J3a = suara vp; buang bila filem akhir tanpa suara sintetik.
- J3a 🟡 19 Dis 00:30 UTC `7f75240`: `pakej video init` + `video/skrip.json` 11 baris naratif (legasi LULUS, gaya lulus) + `suara`
  vp (klon pemilik, cache `video/work/suara/`, diabaikan git) → `video/filem.json` masa diukur, **102.8 s**; `video/SHOTS.md`
  (11 tangkapan PRODUCTION, perkataan wajib); ADR 0019. `index.tmpl` masih rangka enjin (8 s) — J3b.
- J2 🟡 18 Dis 23:35 UTC: `bash scripts/forge-deploy.sh production` di `1517d6c` (lint 0, production 2.0.0) + `forge install -e
  production` one-atlas-asus = Up-to-date (dev v3 juga kekal dipasang) — `docs/bukti/j2/deploy.md`. Butir wakil terbuka:
  **`k-818f7e88`** (Sharing → baris `sunclaim` dalam `~/ops/codegeist/pautan-pasang.txt`, sasaran Sab 19 Dis 12:00) dan
  **`k-f419ff67`** (pasang di sasateguh-dev melalui pautan, berjam, 5 keputusan → `bukti/sunclaim-h1/`, sasaran Sab 19 Dis 16:00).
- E5h ✅ 18 Dis: `scripts/ukur-tapak.sh` (Load sample → panel → Remove sample melalui REST Jira, kod app sendiri, KVS dalam memori)
  di one-atlas-asus projek MSD: 10/10 keputusan = JUDGES (EN + BM), 4 keputusan berbeza, teks Jira = teks dihantar, 10/10 dipadam
  (`docs/bukti/teras/rest-jira.md`, laporan `docs/bukti/teras/README.md`). `forge install list` dev v3 Up-to-date. `forge logs` 7 hari:
  hanya `getPanelState MSD-19` (S1) — panel/admin/tindakan belum pernah dipanggil di tapak. Butir wakil terbuka: **`k-50d5b077`**
  (panel + tab Sample data → `docs/bukti/teras/`, sasaran Sab 19 Dis 12:00) dan **`k-3779ff24`** (ejen Rovo 3 soalan + empat
  keputusan + assign + Remove → `docs/bukti/ejen/transkrip.md`, sasaran Sab 19 Dis 14:00). Hasilnya = bukti N10u (d).
- E5 ✅ 18 Dis `873628e` `296d680` `7b682be` `d81bbbc`: tindakan `route-claim`, `list-missing-evidence`, `draft-claim-pack` (GET) +
  `record-decision` (UPDATE, input wajib `confirmed` = true; komen keputusan + serah semula kepada pelapor) dalam `src/rovo-actions.ts`
  atas `panelApi().assess` (fakta yang orang sebut dalam chat menindih teks laporan; tiada work item = fakta sahaja). Ejen = 5
  tindakan, prompt dikemas (`resources/agent/prompt.md`). Teks EN/BM `action.*` `comment.*` `manifest.*`. ADR 0018. Ujian root 186
  (rovo-actions 22). Deploy dev 3.2.0 (minor, tiada skop baharu), `forge lint` 0, install one-atlas-asus Up-to-date
  (`docs/bukti/e5/deploy.md`). Belum diukur di tapak: perbualan ejen yang memanggil tindakan baharu (E5h).
- E4 ✅ 18 Dis `33a3f9e` `d116d5f` `64655b5` `935d006`: `config/sample-data.json` (6 pemasangan + 5 laporan EN/BM, tarikh
  berlabel) → keputusan MC · IW · OOW · NI (tiga penanggung) · OOW (kerja pasang tamat, panel masih berwaranti). Tab admin
  «Sample data» (`src/sample.ts`, `src/jira-write.ts`, `sample-tab.tsx`): pilih projek → Load sample (rekod `sample:loaded`,
  undur bila separuh gagal) / Remove sample (satu dialog, senarai kunci; work item yang Jira enggan padam disimpan + dinamakan).
  Skop baharu `write:jira-work`. `docs/JUDGES.md` jadual DIJANA melalui panel (`bash scripts/jana-contoh.sh`; ujian 5/5 + 4
  keputusan). ADR 0017. Ujian root 161. Deploy dev v3 (`--approve MAJOR_VERSION_RULE`) + `forge install --upgrade` one-atlas-asus
  = Up-to-date (skop read+write diterima). Pembaikan penyemak `440e5fb`: Load sample kini mencipta laporan dalam bahasa Jira admin
  (tab hantar `context.locale`; resolver jatuh ke `context.locale` — `loadRequest`), ujian BM 5/5; deploy dev `440e5fb`. Tab admin + panel BELUM dirender di tapak — E5h tangkap (EN + BM) + tekan Load/Remove.
- E3 ✅ 18 Dis `ef4b820` `ef0a3e9` `226c4b1`: panel membaca work item (REST Jira `asUser`, skop baharu `read:jira-work`) →
  `engine/report-text.ts` (baris berlabel; siri tanpa label hanya bila ada dalam daftar) → `routeClaim`; pilihan punca + tanda bukti
  disimpan KVS `report:<KEY>` (`src/answers.ts`); draf `engine/claim-pack.ts` untuk 4 keputusan (EN/BM, dialog boleh sunting, tiada
  butang hantar). `src/panel.ts` `panelApi().assess` = teras yang tindakan Rovo E5 boleh guna semula. ADR 0016. Ujian root 146
  (klon `git archive`). Skop diterima (`install --upgrade` pada E4);
  panel belum dirender di tapak — tangkap pada E5h (`docs/bukti/teras/`, EN + BM).
- E2 ✅ 18 Dis: `src/storage.ts` `Register` (KVS), `src/admin.ts` + `src/admin-resolvers.ts`, halaman admin; ADR 0015. Halaman admin
  BELUM dirender di tapak — E5h tangkap.
- E1 ✅ 18 Dis `61de4c7` + `27eed6d`: `engine/{dates,terms,route,routing-doc}.ts`, `config/warranty-terms.json` (jenama fiksyen
  Arunel/Ostrid/Quillox/Vantrel, `sample terms`; carian web: tiada pengeluar solar bernama begitu), `docs/ROUTING.md` DIJANA
  (`bash scripts/jana-routing.sh`; ujian «basi = merah»), ADR 0014. Ujian enjin 56 (dates 8 · terms 12 · route 34 · doc 2), jumlah
  root 72 lulus dalam klon `git archive`. E2 guna `parseTermsConfig` untuk mengesahkan suntingan admin; E3/E4 guna `routeClaim` +
  kunci locale `reason.*` / `missing.*` / `evidence.*` + `format()` dalam `src/i18n.ts`.
- N10 ✅ 18 Dis: ADR 0012 storan (KVS, kunci ikut siri + indeks tapak), ADR 0013 nama kekal «Sunclaim» (Marketplace REST
  `count: 0`; satu produk web tidak berkaitan `sunclaim.online`), `docs/SOURCES.md` (S1 terma pengeluar, S2 energy.gov.au),
  `docs/REKA.md`, `video/SKRIP.md` draf (≥ 90 s, PASTE §8.3).
- README (bahagian J5 awal) ✅ 16 Dis `e35f239`: `README.md` + `README.ms.md`, gambar `docs/images/` (potongan bukti panel MSD-19 +
  halaman menunggu; logo = `site/app/icon.svg`). `gilap readme ~/sunclaim` LULUS ⚠3. Baki J5: pautan video/dek, keluarkan nota agen dari git.
- W1 + W1h ✅ 16 Dis: `https://sunclaim.sasateguh.com` = halaman menunggu (noindex, 4 `<h2>`, tanda jenama, og/favicon) sehingga
  `site/kit.config.json` `publicAt` (Sel 22 Dis 04:00 MYT); laman penuh = `/?preview=<token>` (token `site/deploy/preview.token`
  0600, diabaikan git; kuki simpan SHA-256). Deploy `v0.1.1` (undur `site/deploy/deploy.sh --rollback` → v0.1.0). `meta-awam` LULUS;
  `rupa ukur` h2 4 · img 1 · jenama · tiada limpahan 320 · citarasa 0. `rupa banding <slug>` hanya mengukur `demo.url` (Cutoff) —
  laman Sunclaim diukur dengan `rupa ukur` terus. Tangkapan `docs/bukti/w1h/`. Semakan selepas suis = kerja barisan **#8226**
  (21 Dis 20:05 UTC: meta-awam + tiada noindex + `data-mode="full"` + `rupa ukur`; gagal = notify warn).
- S1 ✅ ditutup 15 Dis: panel dirender di MSD-19 (`docs/bukti/s1-tugasan/3-panel.png`), `getPanelState {"issueKey":"MSD-19"}`
  12:32:40Z dalam `forge logs` (`docs/P0.md` §1); sesi ejen = `Needs information` (§2). Ejen Forge tiada halaman Surfaces dalam
  Rovo Studio — tiada tangkapan Surfaces (catatan dalam folder bukti). Butir wakil `k-34df2129` ditutup.
- DNS `sunclaim.sasateguh.com` A oren (undur: `cf-dns.py undur ~/ops/cloudflare/rekod/sunclaim.sasateguh.com-dns-20261211T144006Z.json`).
- Deploy Forge: `bash scripts/forge-deploy.sh development` (tag tempatan `forge-<env>-semasa/-sebelum`), undur
  `scripts/forge-undur.sh <env>`. `forge lint` perlukan log masuk → CI pakai `scripts/semak-manifest.mjs` (ADR 0010).

## Nota dalaman (BM, keluar dari repo pada J5 ikut `gilap`)
- Jadual empat hantaran Codegeist (RT-P2): Ratchet (`~/codegeist`, entri kembar) = Software Teams + MCP · Cutoff (`~/cutoff`) =
  Specialized + Teamwork Graph · Linkproof (`~/linkproof`) = Business + Marketplace · Sunclaim (repo ini) = Specialized (hantaran
  kedua) + Best Agents. Keutamaan bila bertembung: Cutoff > Linkproof > Sunclaim.
- `trek-projek` memegang satu folder setiap trek: Specialized didaftar ke `~/cutoff`; Sunclaim dalam kategori itu direkod ADR 0009 +
  `docs/SUBMISSION.md` (J7), bukan `trek-projek`.
- Kelayakan Forge: `~/ops/codegeist/forge.env` dalam shell larian SAHAJA.
