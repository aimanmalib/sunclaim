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
});
