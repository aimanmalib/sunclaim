# 0012: Installation register in the Forge Key-Value Store

- Status: accepted
- Date: 2026-12-18
- Refines: 0003

## Decision
Installations, their components and the warranty terms live in the Forge Key-Value Store (`@forge/kvs`), not in Custom
Entities. One key per installation, keyed by the normalised serial number of each component
(`installation:<SERIAL>` → installation id), the installation record itself under `install:<id>`, and one site index
key (`index:installations`) listing installation ids for the admin page and the one-click sample. Warranty terms and
workmanship periods are one key per term set (`terms:<id>`). Every lookup the engine needs is "find by serial" or
"list all for this site", which the key layout answers without a query language; the S1 lookup
(`src/storage.ts`) already reads a key by serial. Custom Entities are taken up only if a later row needs a query the
KVS cannot answer (for example "all installations whose workmanship period ends this month"); that change would get
its own record. No storage spike was run: the schedule (cut-down row N10) leaves no room for one, and nothing in the
scope needs indexed queries.

## Rollback
The storage calls sit behind `src/storage.ts`; moving to Custom Entities changes that module and adds an `entities`
block to `manifest.yml`, without touching the engine.
