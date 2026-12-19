# Security

Sunclaim runs entirely inside Atlassian Forge. It has no outbound network access (`permissions.external` is empty), makes
no language model calls, and stores its data in the app's own Forge storage on the site that installed it. Its scopes are
`storage:app`, `read:jira-work` and `write:jira-work`.

## Reporting a problem

Please do not open a public issue for a security problem. Email **hello@sasateguh.com** with:

- what you found and where (file, module or screen);
- steps to reproduce it on a Jira Cloud site;
- what an attacker could do with it.

Fixes ship as a new Forge deployment; the affected version and the fix are
recorded in `CHANGELOG.md`.

## Supported versions

Only the latest deployment of the app is supported.
