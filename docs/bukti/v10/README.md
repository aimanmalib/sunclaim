# The decision page on the live site

`https://sunclaim.sasateguh.com/try`, 22 December 2026, site v0.5.0. The page runs the app's own engine (ADR 0032).

| Check | Result |
|---|---|
| `GET /try` | 200, indexable, its own canonical address |
| Share card and icon check on `/` and `/try` | pass |
| `scrollWidth` = `clientWidth`, English and Malay, live page | 1440 (Chromium), 390 (WebKit, iPhone 13), 320 (WebKit) |
| Browser tests before the deploy, WebKit iPhone 13 and Chromium 1440 | 20 of 20 on each |
| Same result as the Jira panel resolver: 5 reports, 2 languages, 4 cause settings | 40 of 40 (`tests/helpers/try-page.ts`) |
| Requests sent while choosing causes | 0 (`site/tests/e2e/try.spec.ts`) |

Captures of the live page after **Installation fault** is chosen on report R4: `try-desktop-*`, `try-iphone-*` and
`try-320-*` in English (`en`) and Malay (`ms`). `home-iphone.png` is the home page.
