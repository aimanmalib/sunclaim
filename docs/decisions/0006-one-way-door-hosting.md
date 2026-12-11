# 0006 — One-way door: hosting

- Status: accepted
- Date: 2026-12-11

## Decision
The app is hosted by Atlassian Forge (development and production environments). The public site is a container on our own host behind
a reverse proxy, at `https://sunclaim.sasateguh.com`.

## Why
Forge hosts the app at no cost within its free allowance. The public site only serves pages and the in-browser router; it stores nothing.

## Consequences
The site can be redeployed or rolled back independently (`site/deploy/deploy.sh`). The app is rolled back by redeploying a previous tag.
