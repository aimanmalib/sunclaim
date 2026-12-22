<p align="center"><img src="docs/images/logo.svg" width="112" height="112" alt="Sunclaim"></p>

<h1 align="center">Sunclaim</h1>

<p align="center"><img src="https://img.shields.io/badge/Codegeist-2026-181818" alt="Codegeist 2026"> <img src="https://img.shields.io/badge/Atlassian-Forge-ff2f00" alt="Atlassian Forge"> <img src="https://img.shields.io/badge/lesen-MIT-181818" alt="Lesen: MIT"></p>

<p align="center"><b>Tugaskan laporan kerosakan solar kepada Sunclaim, ia menentukan waranti siapa yang terpakai.</b> · <i>Assign a solar fault report to Sunclaim and it works out whose warranty applies.</i><br>
<a href="https://youtu.be/RM-FRywo0pQ"><b>▶︎ video, 103 s</b></a> · <a href="https://sunclaim.sasateguh.com"><b>laman hidup</b></a> · <a href="#mula-pantas-untuk-juri">Mula pantas untuk juri</a> · <a href="docs/JUDGES.md">Panduan ujian (EN)</a> · <a href="#cara-menjalankan">Cara menjalankan</a> · <a href="#had">Had</a> · <a href="README.md">English</a><br>
Built in Malaysia by <a href="https://aimanmalib.com">Aiman Malib</a> · <a href="https://sasateguh.com">Sasa Teguh</a></p>

4 keputusan untuk setiap laporan kerosakan, 5 tindakan ejen, 3 skop kebenaran Forge dan 0 panggilan ke mana-mana servis luar.

<p align="center"><img src="docs/images/jira-panel-manufacturer-claim.png" width="640" alt="Panel Sunclaim pada work item Jira di production: keputusan Manufacturer claim, nombor siri, komponen, tarikh pasang, tarikh tamat kedua-dua waranti, sebabnya, dan empat bukti untuk ditanda."></p>

Sunclaim ialah app Jira di atas Atlassian Forge untuk **Codegeist 2026** (kategori Apps for Specialized Industries; bonus Best
Agents, ejen Rovo yang boleh ditugaskan). Ia ejen Rovo untuk pemasang solar: tugaskan laporan kerosakan dalam Jira kepadanya,
dan ia menentukan waranti siapa yang terpakai, bukti apa yang belum ada, dan menderaf tuntutan. Seorang manusia menyemak draf
itu dan menghantarnya. App ini tidak pernah menghantar apa-apa sendiri.

## Mula pantas untuk juri

Lebih kurang 10 minit di tapak Jira anda sendiri. Panduan penuh dengan hasil yang dijangka: [`docs/JUDGES.md`](docs/JUDGES.md).

1. **Pasang** melalui pautan pemasangan dalam arahan ujian hantaran. Sunclaim meminta storan app serta akses baca dan tulis
   work item, dan tidak membuat panggilan ke luar tapak Atlassian anda.
2. **Muat contoh:** Settings → Apps → Sunclaim → **Sample data** → **Load sample**. Ia mencipta 5 laporan kerosakan fiksyen
   (R1 hingga R5) dalam projek perisian dan menyenaraikan kuncinya.
3. **Buka setiap laporan** dan panel Sunclaim (butang **Sunclaim** di bawah tajuk, atau **View app actions** → **Sunclaim**).
   R1 = Manufacturer claim, R2 = Installer workmanship, R3 dan R5 = Out of warranty, R4 = Needs information. Pada R4, pilih
   punca dan keputusan berubah. Pada R1, tekan **Draft claim pack**.
4. **Tanya ejen** (perlu Rovo): dalam Rovo chat tanya Sunclaim «Whose warranty covers R1?», atau tugaskan R2 kepada
   **Sunclaim** dalam projek perisian dan baca jawapannya di bawah **Agent sessions**.
5. **Buang contoh** dari tab yang sama selepas selesai.

## Masalahnya

Pasukan servis pemasang solar menerima laporan kerosakan: inverter yang terpadam setiap petang, satu rentetan panel yang hanya
menghasilkan separuh berbanding tahun lepas, bateri yang tidak lagi menyimpan cas. Sebelum sesiapa menghantar juruteknik,
seseorang perlu menjawab satu soalan: siapa yang membayar pembaikan? Komponen yang rosak dalam tempoh waranti produk = tuntutan
kepada pengeluar. Kerosakan berpunca daripada kerja pemasangan = janji kerja pemasang sendiri. Kedua-dua tempoh sudah tamat =
pelanggan membayar. Selalunya jawapan jujurnya ialah belum boleh diputuskan, kerana nombor siri, tarikh pasang atau gambar
belum ada.

## Apa Sunclaim buat

Penyelaras menugaskan work item kepada ejen Sunclaim, atau membuka panel Sunclaim padanya: butang **Sunclaim** di bawah tajuk work item, atau ikon **View app actions** di sebelah tajuk → **Sunclaim**. Ejen mencari pemasangan melalui
nombor siri dalam laporan, memberi satu daripada empat keputusan (`Manufacturer claim`, `Installer workmanship`,
`Out of warranty`, `Needs information`) dan menyenaraikan bukti yang belum ada. Draf tuntutan dibuka dalam dialog yang boleh disunting, dengan butang **Copy** dan tanpa
butang hantar. Terma waranti disimpan di halaman admin, bukan dalam kod. Jawapan ejen hanya kelihatan kepada orang yang
bertanya sehingga dia menekan **Draft comment**.

## Cara menjalankan

Perlu Node 22, akaun Atlassian dengan developer space Forge, dan tapak Jira Cloud yang anda tadbir. Arahan penuh ada dalam
[README Inggeris](README.md#run-it): `npm ci`, `npx forge register Sunclaim`, `npx forge deploy -e development`, kemudian
`npx forge install` ke tapak anda. Ujian: `npx vitest run`.

## Had

- Sunclaim menderaf tuntutan; manusia yang menghantarnya.
- Jenama, model, pemasangan dan terma waranti dalam demo ialah fiksyen («sample terms»), bukan terma pengeluar sebenar.
- Menugaskan work item kepada ejen berfungsi dalam projek perisian Jira; untuk work item service desk, tanya ejen dalam Rovo chat.
- Sunclaim tidak menganalisis gambar.
- Ejen tidak menulis pada work item dengan sendirinya: jawapannya «Only visible to you» sehingga seseorang menekan
  **Draft comment** atau mengesahkan tulisan itu.
- Laman awam memaparkan halaman menunggu sehingga Selasa 22 Disember 2026, 04:00 GMT+8.

## Lesen

MIT, lihat [LICENSE](LICENSE).
