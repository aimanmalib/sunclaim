# 0013: The product name stays "Sunclaim"

- Status: accepted
- Date: 2026-12-18

## Measurement (2026-12-18, 20:25 UTC)
- Atlassian Marketplace REST search `GET https://marketplace.atlassian.com/rest/2/addons?text=sunclaim` → `count: 0`
  (and `text=claimroute` → `count: 0`).
- One web search for "Sunclaim app Atlassian Marketplace Jira" found one unrelated web product named SunClaim
  (`sunclaim.online`, solar sales leads from a street address). It is not an Atlassian app and does not route warranty
  claims.

## Decision
Keep "Sunclaim". The rule set before the event was: rename to "Claimroute" only on a clash with an existing Atlassian
app. There is none. The submission name is "Sunclaim: warranty claim agent for solar installers", which says what the
app does and separates it from the unrelated web product.

## Rollback
A rename touches `manifest.yml` (display name and agent name), `locales/*.json`, `site/messages/*.json`, the README
and the site mark; the Forge app id stays the same.
