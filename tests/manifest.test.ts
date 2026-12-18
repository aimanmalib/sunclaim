import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import en from '../locales/en.json';

const manifest = parse(readFileSync(new URL('../manifest.yml', import.meta.url), 'utf8'));
const m = manifest.modules;

describe('manifest', () => {
  it('keeps its labels identical to locales/en.json', () => {
    expect(m['jira:issuePanel'][0].title).toBe(en['manifest.panel_title']);
    expect(m['jira:adminPage'][0].title).toBe(en['manifest.admin_title']);
    const agent = m['rovo:agent'][0];
    expect(agent.name).toBe(en['manifest.agent_name']);
    expect(agent.description).toBe(en['manifest.agent_description']);
    expect(agent.conversationStarters).toEqual([
      en['manifest.starter_route'],
      en['manifest.starter_evidence'],
      en['manifest.starter_lookup'],
    ]);
    const lookup = m.action.find((a: { key: string }) => a.key === 'lookup-installation');
    expect(lookup.actionVerb).toBe('GET');
    expect(lookup.name).toBe(en['manifest.action_lookup_name']);
    expect(lookup.description).toBe(en['manifest.action_lookup_description']);
    expect(lookup.inputs.serialNumber.title).toBe(en['manifest.input_serial_title']);
    expect(lookup.inputs.serialNumber.description).toBe(en['manifest.input_serial_description']);
  });

  it('has no outbound network, no agent connector and only read verbs so far', () => {
    expect(manifest.permissions?.external).toBeUndefined();
    expect(m['rovo:agentConnector']).toBeUndefined();
    expect(JSON.stringify(manifest)).not.toMatch(/external\.fetch|api\.openai|anthropic|llm/i);
    for (const action of m.action) expect(action.actionVerb).toBe('GET');
  });

  it('asks only for app storage and work item access (the panel reads the report; the admin loads and removes the sample)', () => {
    expect([...manifest.permissions.scopes].sort()).toEqual(['read:jira-work', 'storage:app', 'write:jira-work']);
  });

  it('gives the admin page its own resolver function, separate from the panel', () => {
    const admin = m['jira:adminPage'][0];
    expect(admin.resolver.function).not.toBe(m['jira:issuePanel'][0].resolver.function);
    expect(m.function.find((f: { key: string }) => f.key === admin.resolver.function).handler).toBe('index.adminHandler');
  });

  it('lists only actions that exist and points every function at an exported handler', async () => {
    const actionKeys = new Set(m.action.map((a: { key: string }) => a.key));
    for (const key of m['rovo:agent'][0].actions) expect(actionKeys.has(key)).toBe(true);
    const entry = await import('../src/index');
    for (const fn of m.function) {
      const [file, name] = String(fn.handler).split('.');
      expect(file).toBe('index');
      expect(typeof (entry as Record<string, unknown>)[name!]).toBe('function');
    }
    // Importing the whole entry graph (Forge runtime packages) takes seconds on a busy CI host.
  }, 30_000);
});
