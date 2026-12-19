// Pure check shared by the resolver (src/sample.ts) and the admin page; no Forge imports, so the page bundle can use it.

/** A sample record whose work items are still in Jira while its installations are gone (docs/decisions/0026). */
export const needsRestore = (rec: { installationIds: string[]; workItems: string[] }): boolean =>
  rec.installationIds.length === 0 && rec.workItems.length > 0;
