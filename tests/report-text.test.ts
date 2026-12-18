import { describe, expect, it } from 'vitest';
import config from '../config/report-parsing.json';
import { ReportParsingError, causeFromValue, extractReport, labelledValues, parseReportParsing } from '../engine/report-text';
import { PARSING } from './fixtures/parsing';

describe('report text: labelled lines', () => {
  it('reads "label: value" lines with bullets, bold markers and other separators, case ignored', () => {
    const text = 'Inverter dead\n- Serial number: tc-inv-1\n**Cause**: wiring\nS/N = AB-123\nnot a serial line: x';
    expect(labelledValues(text, PARSING.labels.serial)).toEqual(['tc-inv-1', 'AB-123']);
    expect(labelledValues(text, PARSING.labels.cause)).toEqual(['wiring']);
  });

  it('takes the serial from a labelled line before any other serial-shaped word', () => {
    const r = extractReport('Ticket for site X9-77\nSerial: tc-inv-1 (inverter)', PARSING);
    expect(r.serials).toEqual([
      { serial: 'TC-INV-1', labelled: true },
      { serial: 'X9-77', labelled: false },
    ]);
  });

  it('keeps unlabelled words only when they mix letters and digits, so dates and plain words are not serials', () => {
    const r = extractReport('Fault on 2024-05-01 at house 12, unit TC-PNL-1 is hot', PARSING);
    expect(r.serials).toEqual([{ serial: 'TC-PNL-1', labelled: false }]);
  });

  it('lists each serial once and stops at the configured number of candidates', () => {
    const r = extractReport('A1B0 A1B0 C2D0 E3F0 G4H0 I5J0 K6L0', PARSING);
    expect(r.serials.map((s) => s.serial)).toEqual(['A1B0', 'C2D0', 'E3F0', 'G4H0', 'I5J0']);
  });

  it('reads Malay labels', () => {
    const r = extractReport('Nombor siri: TC-INV-1\nPunca: pemasangan longgar\nTarikh lapor: 2025-01-09', PARSING);
    expect(r).toEqual({ serials: [{ serial: 'TC-INV-1', labelled: true }], cause: 'installation', reportedOn: '2025-01-09' });
  });

  it('reads the report date only from a labelled ISO date', () => {
    expect(extractReport('Reported on: 2025-02-03 by phone', PARSING).reportedOn).toBe('2025-02-03');
    expect(extractReport('Reported on: last Tuesday', PARSING).reportedOn).toBeNull();
    expect(extractReport('It broke on 2025-02-03', PARSING).reportedOn).toBeNull();
  });
});

describe('report text: fault cause', () => {
  it('uses the cause word named first in the value', () => {
    expect(causeFromValue('installation, not a product defect', PARSING.causeWords)).toBe('installation');
    expect(causeFromValue('product defect after wiring check', PARSING.causeWords)).toBe('product');
    expect(causeFromValue('Tidak diketahui lagi', PARSING.causeWords)).toBe('unknown');
  });

  it('matches whole words only', () => {
    expect(causeFromValue('productive day', PARSING.causeWords)).toBeNull();
    expect(causeFromValue('reinstallation', PARSING.causeWords)).toBeNull();
  });

  it('never guesses a cause from unlabelled text', () => {
    expect(extractReport('Looks like an installation problem to me', PARSING).cause).toBeNull();
  });

  it('skips a labelled line it cannot read and uses the next one', () => {
    expect(extractReport('Cause: see photos\nCause: product', PARSING).cause).toBe('product');
  });
});

describe('report parsing config', () => {
  it('accepts the shipped config/report-parsing.json', () => {
    expect(() => parseReportParsing(config)).not.toThrow();
  });

  it('lists every problem in a broken config', () => {
    try {
      parseReportParsing({ labels: { serial: [] }, causeWords: {}, serialPattern: '([', maxSerialCandidates: 0 });
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(ReportParsingError);
      expect((e as ReportParsingError).problems).toHaveLength(8);
    }
  });
});
