# Sunclaim site

Public site of Sunclaim, a Jira app for solar installer service teams that decides whose warranty applies to a fault.
The home page, in English and Malay: the question the app answers, the four answers it gives, how a report becomes a draft claim,
steps for judges to try their own installation, and a link to the demo video. `/try` runs the app's own
decision rules in the browser over its five sample reports. `/judges` is the full judge guide.
Built from the house entry kit; the kit's sample product has been removed.

Node 22 or newer. `npm run dev` for development.

## Change it without touching code

| What | Where |
|---|---|
| Name, event, URL, links to slides / video / source, accent colour, corner radius, languages | `kit.config.json` |
| Every visible sentence, in English and Malay | `messages/en.json`, `messages/ms.json` |
| When the site opens to everyone and to search engines (`publicAt`), and the zone its date is shown in (`launchZone`) | `kit.config.json` |
| The answers shown (`outcomes`), the cracked panel (`faultyPanel`), the report `/try` opens on (`tryStart`), the example values in the judges' steps (`judgeTry`) | `data/site.json` |
| The reports, rules and wording on `/try` | `config/` and `locales/` in the repository, then `node scripts/bina-enjin-laman.mjs` from its root |
| The judge guide at `/judges` | `docs/JUDGES.md` in the repository, then `node scripts/jana-panduan.mjs` from its root |
| Fonts, type scale, spacing, base colours | `design/tokens.json`, then `npm run tokens` |

The design rules are in [DESIGN.md](DESIGN.md).

## Tests

```bash
npm test             # no colour or size outside tokens, same keys in every language, motion rules
npm run e2e          # page content + visual floor, WebKit iPhone 13 and Chromium 1440 (needs a build)
```

The floor checks every page at 320 px and in both languages: no horizontal overflow, every tappable thing at least
44 px, clean console.

## Share card and screenshots

`npm run og` renders `/share-card` into `public/og.png` and `app/apple-icon.png`. `node scripts/shots.mjs <url> <dir>`
takes first-screen shots at 1440, iPhone 13 (WebKit) and 320 px. Both need a running server.

## Deploy

`Dockerfile` builds a standalone image. `deploy/` holds a compose file, a Traefik route with compression, and
`deploy.sh` (build, start, verify, roll back).

## Third-party code

See [THIRD_PARTY.md](THIRD_PARTY.md): shadcn/ui components (MIT), Figtree and Geist Mono (OFL 1.1), and the npm packages.

## Honest limits

- `/try` runs the app's rules over the five sample reports only. Sunclaim itself runs inside Jira: nobody can enter their own
  fault report here, and evidence, drafts and the Rovo agent are in the app.
- The brands, installations and warranty terms it mentions are fictional sample terms.
- Before `publicAt` in `kit.config.json` (22 December 2026, 04:00 GMT+8) the same address served a holding page. That page is
  still in the code and in the tests, and moving `publicAt` later brings it back.
