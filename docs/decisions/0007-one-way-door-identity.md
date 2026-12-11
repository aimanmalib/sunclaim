# 0007 — One-way door: identity is the Atlassian account

- Status: accepted
- Date: 2026-12-11

## Decision
Users are Atlassian account holders on the installing site. Sunclaim keeps no user table, passwords or sessions of its own. The public
site has no accounts.

## Why
Forge supplies the signed-in user and site context to every resolver and action; Jira permissions already decide who can see a work item.

## Consequences
Admin-only screens rely on the Jira admin page module, which Jira restricts to administrators.
