# 0004 — One-way door: no mobile app

- Status: accepted
- Date: 2026-12-11

## Decision
No native mobile app. Sunclaim runs inside Jira (web and Atlassian's own mobile clients render UI Kit) and on a responsive public site.

## Why
Service teams triage fault reports in Jira. A separate mobile app adds a platform with no gain for the routing decision.

## Consequences
The public site is tested on a small phone viewport (WebKit, iPhone 13 profile) and at 320 px width.
