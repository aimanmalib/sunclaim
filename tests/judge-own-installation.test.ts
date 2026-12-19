// A judge's own data, end to end, with the shipped config: register an installation on the admin page (not the
// sample), write a fault report that names its serial, open the panel; then edit the install date on the admin page
// and open the panel again. The decision must follow the edit — nothing is cached and nothing comes from the sample.
// Periods are read from config/warranty-terms.json, so the test holds when the owner changes the sample terms.
import { beforeEach, describe, expect, it } from 'vitest';
import parsingConfig from '../config/report-parsing.json';
import sampleData from '../config/sample-data.json';
import defaultTerms from '../config/warranty-terms.json';
import { addMonths, warrantyEndsOn } from '../engine/dates';
import { parseReportParsing } from '../engine/report-text';
import { parseTermsConfig } from '../engine/terms';
import { adminApi } from '../src/admin';
import { AnswersStore } from '../src/answers';
import type { WorkItem } from '../src/jira';
import { panelApi } from '../src/panel';
import { Register } from '../src/storage';
import { judgeSection, readDoc } from './helpers/judges-doc';
import { MemoryStore, counterIds } from './helpers/memory-store';

const TERMS = parseTermsConfig(defaultTerms);
const INVERTER = TERMS.terms.find((t) => t.componentType === 'inverter')!;
const SERIAL = 'JUDGE-INV-7731';
const REPORTED = '2026-12-20';
const yearsBefore = (date: string, years: number) => addMonths(date, -12 * years);

const sampleSerials = sampleData.installations.flatMap((i) => i.components.map((c) => c.serialNumber));

let items: Record<string, WorkItem>;
let admin: ReturnType<typeof adminApi>;
let panel: ReturnType<typeof panelApi>;

beforeEach(() => {
  const store = new MemoryStore();
  const register = new Register(store, defaultTerms, counterIds());
  admin = adminApi(register);
  items = {};
  panel = panelApi({
    register,
    answers: new AnswersStore(store),
    parsing: parseReportParsing(parsingConfig),
    fetchWorkItem: async (k) => items[k] ?? null,
  });
});

const installation = (installedOn: string) => ({
  site: 'Judge test roof',
  installedOn,
  components: [{ type: 'inverter', brand: INVERTER.brand, serialNumber: SERIAL.toLowerCase() }],
});

const decide = async (key: string) => {
  const r = await panel.getPanel(key);
  if (!r.ok) throw new Error(r.error);
  return r.view.result;
};

describe("a judge's own installation (admin page → work item → panel)", () => {
  it('uses a serial and a period that are not the sample data', () => {
    expect(sampleSerials).not.toContain(SERIAL);
    // Two years old must be inside the inverter product period and fifteen years outside every period.
    expect(INVERTER.productMonths).toBeGreaterThan(24);
    const longest = Math.max(TERMS.workmanship.months, ...TERMS.terms.map((t) => t.productMonths));
    expect(longest).toBeLessThan(15 * 12);
  });

  it('routes a fresh installation, then follows an edited install date', async () => {
    const saved = await admin.saveInstallation({ installation: installation(yearsBefore(REPORTED, 2)) });
    if (!saved.ok) throw new Error(JSON.stringify(saved.problems));
    expect(saved.state.installations).toHaveLength(1);
    const id = saved.state.installations[0]!.id;

    items['SV-1'] = {
      key: 'SV-1',
      summary: 'Inverter shows no output',
      text: `Inverter shows no output\nSerial number: ${SERIAL}\nSuspected cause: product defect\nReported on: ${REPORTED}`,
      created: `${REPORTED}T02:00:00.000+0000`,
    };

    const first = await decide('SV-1');
    expect(first).toMatchObject({ decision: 'manufacturer_claim', serialNumber: SERIAL, installationId: id, reportedOn: REPORTED });
    expect(first.product).toEqual({
      status: 'active',
      months: INVERTER.productMonths,
      endsOn: warrantyEndsOn(yearsBefore(REPORTED, 2), INVERTER.productMonths),
    });

    const edited = await admin.saveInstallation({ installation: installation(yearsBefore(REPORTED, 15)), id });
    if (!edited.ok) throw new Error(JSON.stringify(edited.problems));
    expect(edited.state.installations).toHaveLength(1);

    const second = await decide('SV-1');
    expect(second.decision).toBe('out_of_warranty');
    expect(second.installationId).toBe(id);
    expect(second.warrantyStart).toBe(yearsBefore(REPORTED, 15));
    expect(second.product.status).toBe('expired');
    expect(second.product.endsOn).toBe(warrantyEndsOn(yearsBefore(REPORTED, 15), INVERTER.productMonths));
  });

  it('answers Needs information once the installation is deleted', async () => {
    const saved = await admin.saveInstallation({ installation: installation(yearsBefore(REPORTED, 2)) });
    if (!saved.ok) throw new Error('save failed');
    items['SV-2'] = { key: 'SV-2', summary: 'Inverter fault', text: `Inverter fault\nSerial number: ${SERIAL}\nReported on: ${REPORTED}`, created: `${REPORTED}T02:00:00.000+0000` };
    await admin.deleteInstallation({ id: saved.state.installations[0]!.id });
    expect((await decide('SV-2')).decision).toBe('needs_information');
  });

  // docs/JUDGES.md «Try your own installation» tells judges what to type. The description lines are read from the
  // guide itself and run through the panel, so a guide that drifts from what the panel reads fails here.
  it('the judge guide steps give the decisions it promises', async () => {
    const section = judgeSection();
    expect(section).toContain(`**${SERIAL}**`);
    expect(section).toContain(`brand **${INVERTER.brand}**`);
    const lines = [...section.matchAll(/`([^`]+)`/g)].map((m) => m[1]!);
    expect(lines).toEqual([`Serial number: ${SERIAL}`, 'Suspected cause: product defect']);

    const saved = await admin.saveInstallation({ installation: installation(yearsBefore(REPORTED, 2)) });
    if (!saved.ok) throw new Error('save failed');
    items['SV-3'] = { key: 'SV-3', summary: 'Inverter shows no output', text: ['Inverter shows no output', ...lines].join('\n'), created: `${REPORTED}T02:00:00.000+0000` };
    const first = await decide('SV-3');
    expect(first).toMatchObject({ decision: 'manufacturer_claim', reportedOn: REPORTED });
    expect(section).toContain('**Manufacturer claim**');

    const edited = await admin.saveInstallation({ installation: installation(yearsBefore(REPORTED, 15)), id: saved.state.installations[0]!.id });
    if (!edited.ok) throw new Error('edit failed');
    expect((await decide('SV-3')).decision).toBe('out_of_warranty');
    expect(section).toContain('**Out of warranty**');
  });

  it('the guide time is not shorter than the measured production run', () => {
    const minutes = Number(/^## Try your own installation \((\d+) minutes\)$/m.exec(readDoc('docs/JUDGES.md'))?.[1]);
    const run = /\*\*Register → removed: (\d+) min (\d+) s\*\*/.exec(readDoc('docs/bukti/jg8/README.md'));
    expect(run, 'measured time in docs/bukti/jg8/README.md').not.toBeNull();
    expect(minutes * 60).toBeGreaterThanOrEqual(Number(run![1]) * 60 + Number(run![2]));
    expect(judgeSection()).toContain(`${run![1]} min ${run![2]} s`);
  });

  it('the submission testing instructions carry the same step', () => {
    const doc = readDoc('docs/SUBMISSION.md');
    const from = doc.indexOf('## Testing instructions');
    const testing = doc.slice(from, doc.indexOf('\n## ', from + 1));
    for (const text of ['try your own installation', SERIAL, `brand ${INVERTER.brand}`, 'Manufacturer claim', 'Out of warranty']) {
      expect(testing).toContain(text);
    }
    expect(testing.split(/\s+/).filter(Boolean).length).toBeLessThanOrEqual(600);
  });
});

