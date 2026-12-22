# The judge guide on the live site

`https://sunclaim.sasateguh.com/judges`, 22 December 2026, site v0.4.1. The page is generated from `docs/JUDGES.md`
(ADR 0031).

| Check | Result |
|---|---|
| `GET /judges` | 200, indexable, its own canonical address |
| Share card and icon check on `/` and `/judges` | pass |
| `scrollWidth` = `clientWidth`, English and Malay, at the top and at step 3 | 1440 (Chromium), 390 (WebKit, iPhone 13), 320 (WebKit) |
| Browser tests, WebKit iPhone 13 and Chromium 1440 | 16 of 16 on each |

Captures of the live page: `judges-desktop-*`, `judges-iphone-*` and `judges-320-*` in English (`en`) and Malay (`ms`);
`*-step3` shows the decision table as a phone reader sees it.
