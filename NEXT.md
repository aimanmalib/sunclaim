# NEXT — Sunclaim

## MULA DI SINI
- **Langkah seterusnya** (PELAN hos, peraturan susunan masa): jam sudah lepas Isn 14 Dis 20:00 MYT dan W1h belum ✅ → **W1 + W1h**
  (laman lulus lantai + deploy) SEBELUM baki E-potongan; S2 (storan, nama, SOURCES, rovo:skill, REKA, SKRIP video) menyusul.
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
