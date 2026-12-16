# NEXT — Sunclaim

## MULA DI SINI
- **Langkah seterusnya** (PELAN hos, peraturan susunan masa): jam > Sel 15 Dis 12:00 MYT dan J1 belum ✅ → **J1** (rangka pakej
  juri dari tangkapan SEMASA: panel dev + laman pratonton) kemudian **J1e** (item Sunclaim dalam `hantar.json`); S2 menyusul.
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
