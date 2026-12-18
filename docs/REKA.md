# REKA: design brief

Two surfaces, two rules.

## The Jira app (UI Kit)
- Native UI Kit components only (`@forge/react`): the panel and the admin page must look like Jira, not like a site
  embedded in Jira. No custom CSS, no images in the panel.
- The panel answers one question, "Whose warranty is this?": the outcome as a `Lozenge` first, one sentence of reason,
  then missing evidence as a list, then the draft claim pack. Outcome colours: `Manufacturer claim` = information,
  `Installer workmanship` = moved, `Out of warranty` = removed, `Needs information` = default.
- Every string comes from `locales/{en,ms}.json`. Terms, periods and required evidence come from admin storage.

## The public site (`site/`)
- The contract is `site/DESIGN.md` (first screen, the rooftop drawing, the four answers, tokens). This file does not
  repeat it.
- House taste applies: Figtree + Geist Mono, warm light background, one accent, drawn SVG world instead of stock
  imagery, no glass header, no animated `filter: blur` / `backdrop-filter`, WebKit iPhone 13 and 320 px checked.
- No real manufacturer names, logos or models anywhere on either surface.
