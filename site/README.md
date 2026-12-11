# Sunclaim site

Public site of Sunclaim, a Jira app for solar installer service teams that decides whose warranty applies to a fault.
For now it is a holding page: the question, what the app will do, the four answers it gives, and "coming soon".
Built from the house entry kit; the kit's sample product has been removed.

Node 22 or newer. `npm run dev` for development.

## Change it without touching code

| What | Where |
|---|---|
| Name, event, URL, links to slides / video / source, accent colour, corner radius, languages | `kit.config.json` |
| Every visible sentence, in English and Malay | `messages/en.json`, `messages/ms.json` |
| The answers shown, the cracked panel, search indexing on or off | `data/site.json` |
| Fonts, type scale, spacing, base colours | `design/tokens.json`, then `npm run tokens` |

The design rules are in [DESIGN.md](DESIGN.md).

## Tests

```bash
npm test             # no colour or size outside tokens, same keys in every language, motion rules
npm run e2e          # holding page + visual floor, WebKit iPhone 13 and Chromium 1440 (needs a build)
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

- Nothing on the site is live: no app, no demo, no data.
- The page is kept out of search results until the public switch.
