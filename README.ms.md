<p align="center"><img src="docs/images/logo.svg" width="112" height="112" alt="Sunclaim"></p>

<h1 align="center">Sunclaim</h1>

<p align="center"><img src="https://img.shields.io/badge/Codegeist-2026-181818" alt="Codegeist 2026"> <img src="https://img.shields.io/badge/Atlassian-Forge-ff2f00" alt="Atlassian Forge"> <img src="https://img.shields.io/badge/lesen-MIT-181818" alt="Lesen: MIT"></p>

<p align="center"><b>Tugaskan laporan kerosakan solar kepada Sunclaim, ia menentukan waranti siapa yang terpakai.</b> · <i>Assign a solar fault report to Sunclaim and it works out whose warranty applies.</i><br>
<a href="https://youtu.be/84P4x8PlpF0"><b>▶︎ video, 103 s</b></a> · <a href="https://sunclaim.sasateguh.com"><b>laman hidup</b></a> · <a href="#cara-menjalankan">Cara menjalankan</a> · <a href="#had">Had</a> · <a href="README.md">English</a><br>
Built in Malaysia by <a href="https://aimanmalib.com">Aiman Malib</a> · <a href="https://sasateguh.com">Sasa Teguh</a></p>

4 keputusan untuk setiap laporan kerosakan, 1 skop kebenaran Forge (`storage:app`) dan 0 panggilan ke mana-mana servis luar.

<p align="center"><img src="docs/images/jira-panel-agent-session.png" width="640" alt="Panel Sunclaim pada work item Jira, dengan sesi ejen di bawahnya: keputusan Needs information, sebabnya, dan dua bukti yang belum ada."></p>

Sunclaim ialah app Jira di atas Atlassian Forge untuk **Codegeist 2026** (kategori Apps for Specialized Industries; bonus Best
Agents, ejen Rovo yang boleh ditugaskan). Ia ejen Rovo untuk pemasang solar: tugaskan laporan kerosakan dalam Jira kepadanya,
dan ia menentukan waranti siapa yang terpakai, bukti apa yang belum ada, dan menderaf tuntutan. Seorang manusia menyemak draf
itu dan menghantarnya. App ini tidak pernah menghantar apa-apa sendiri.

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
`Out of warranty`, `Needs information`) dan menyenaraikan bukti yang belum ada. Jawapan ejen hanya kelihatan kepada orang yang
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
- Keadaan pada 16 Disember 2026: app didaftar, dideploy dan dipasang di tapak binaan; peraturan laluan, halaman tetapan terma
  waranti dan draf tuntutan sedang dibina. Sehingga itu, ejen hanya boleh menjawab Needs information.

## Lesen

MIT, lihat [LICENSE](LICENSE).
