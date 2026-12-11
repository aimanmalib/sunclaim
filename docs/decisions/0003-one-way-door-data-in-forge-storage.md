# 0003 — One-way door: data lives in Forge storage on the customer's site

- Status: accepted
- Date: 2026-12-11

## Decision
Installations, components, warranty terms and workmanship periods are stored in Forge hosted storage on the installing site.
The exact store (Key-Value Store or Custom Entities) is chosen by measurement and recorded in its own decision.

## Why
No data leaves the customer's Atlassian site, the app needs no external server, and there is no institutional data to manage.
The app has no outbound network access (no `external.fetch` permission).

## Consequences
Uninstalling the app removes its data with it. Sample data is fictional and labelled "sample terms".
