# 0002 — One-way door: stack is Atlassian Forge

- Status: accepted
- Date: 2026-12-11

## Decision
Build on Atlassian Forge with UI Kit (`@forge/react`) for the Jira work item panel and the admin page, and Forge resolvers in TypeScript.

## Why
The event rules require it: "Entrants must build an app using Atlassian's Forge platform and integrate with at least one Atlassian product
or platform capability (Jira, Confluence, Jira Service Management, Bitbucket, Teamwork Graph, Rovo)." UI Kit renders native Atlassian
components in light and dark themes with no custom CSS to maintain.

## Consequences
Hosting, authentication and data residency follow Forge. Moving off Forge later means rewriting the UI and storage layers; the
engine in `engine/` stays portable.
