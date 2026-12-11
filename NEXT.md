# NEXT — Sunclaim

## MULA DI SINI
- **Langkah seterusnya: S2** (PELAN hos): spike storan KVS lawan Custom Entities (≤ 1 j) + ADR, semakan nama «Sunclaim»
  (Marketplace + web; bertembung → `Claimroute`), `docs/SOURCES.md` ≥ 2 petikan berpautan, baca dokumen `rovo:skill`,
  `docs/REKA.md`, draf `video/SKRIP.md`, `docs/P0.md` lengkap.
- S1 siap 11 Dis: DNS `sunclaim.sasateguh.com` A oren (undur: `cf-dns.py undur ~/ops/cloudflare/rekod/sunclaim.sasateguh.com-dns-20261211T144006Z.json`);
  app `Sunclaim` didaftar dalam Developer Space sedia ada; dev v2 dipasang di `one-atlas-asus` (Jira); tugasan ejen = BOLEH
  dalam projek perisian (ADR 0011, `docs/P0.md` §2). Work item ujian `MSD-19` (label `sunclaim-s1`) ditugaskan kepada ejen.
- Deploy Forge: `bash scripts/forge-deploy.sh development` (tag tempatan `forge-<env>-semasa/-sebelum`), undur
  `scripts/forge-undur.sh <env>`. `forge lint` perlukan log masuk → CI pakai `scripts/semak-manifest.mjs` (ADR 0010).
- Butir wakil terbuka: `k-34df2129` (tangkapan MSD-19: assignee, sesi ejen, panel, Surfaces → `docs/bukti/s1-tugasan/`,
  sasaran Sab 12 Dis 16:00). Bila fail tiba: komit, dan petik baris log `getPanelState` dari `forge logs` ke `docs/P0.md` §1.

## Nota dalaman (BM, keluar dari repo pada J5 ikut `gilap`)
- Jadual empat hantaran Codegeist (RT-P2): Ratchet (`~/codegeist`, entri kembar) = Software Teams + MCP · Cutoff (`~/cutoff`) =
  Specialized + Teamwork Graph · Linkproof (`~/linkproof`) = Business + Marketplace · Sunclaim (repo ini) = Specialized (hantaran
  kedua) + Best Agents. Keutamaan bila bertembung: Cutoff > Linkproof > Sunclaim.
- `trek-projek` memegang satu folder setiap trek: Specialized didaftar ke `~/cutoff`; Sunclaim dalam kategori itu direkod ADR 0009 +
  `docs/SUBMISSION.md` (J7), bukan `trek-projek`.
- Kelayakan Forge: `~/ops/codegeist/forge.env` dalam shell larian SAHAJA.
