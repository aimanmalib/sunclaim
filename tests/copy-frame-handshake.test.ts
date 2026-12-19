import { describe, expect, it } from 'vitest';
import settingsJson from '../config/copy-frame.json';
import en from '../locales/en.json';
import ms from '../locales/ms.json';
import { messagesFor } from '../src/i18n';
import { copyLabels } from '../src/frontend/panel/copy-text';
import { askSettings, askUntilAnswered, waitForAnswer, type Timers } from '../src/copy-frame/handshake';

// A fake clock: timers run only when the test advances time.
function fakeTimers() {
  let now = 0;
  let next = 0;
  const queue = new Map<number, { at: number; fn: () => void }>();
  const timers: Timers = {
    set: (fn, ms) => { next += 1; queue.set(next, { at: now + ms, fn }); return next; },
    clear: (id) => { queue.delete(id as number); },
  };
  const advance = (ms: number) => {
    const end = now + ms;
    for (;;) {
      const due = [...queue.entries()].filter(([, t]) => t.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
      if (!due) break;
      queue.delete(due[0]);
      now = due[1].at;
      due[1].fn();
    }
    now = end;
  };
  return { timers, advance };
}

const s = { askEveryMs: 500, askTimes: 4, waitOnPressMs: 3000 };

describe('copy frame settings', () => {
  it('reads the shipped config without falling back', () => {
    const got = askSettings(settingsJson);
    expect(got.askEveryMs).toBe(settingsJson.askEveryMs);
    expect(got.askTimes).toBe(settingsJson.askTimes);
    expect(got.waitOnPressMs).toBe(settingsJson.waitOnPressMs);
  });
  it('falls back on missing or out-of-range values', () => {
    expect(askSettings({ askEveryMs: 0, askTimes: 'x', waitOnPressMs: -1 })).toEqual({ askEveryMs: 500, askTimes: 60, waitOnPressMs: 3000 });
  });
});

describe('frame labels before the panel answers', () => {
  it('come from the locale files for the browser or Jira locale', () => {
    expect(copyLabels(messagesFor('en-GB')).copy).toBe(en['panel.draft_copy']);
    expect(copyLabels(messagesFor('ms_MY')).copy).toBe(ms['panel.draft_copy']);
    expect(copyLabels(messagesFor('ms')).failed).toBe(ms['panel.draft_copy_failed']);
  });
});

describe('asking the panel for the draft text', () => {
  it('asks again until the panel answers, then stops', () => {
    const { timers, advance } = fakeTimers();
    let asks = 0;
    let answered = false;
    askUntilAnswered(() => { asks += 1; }, () => answered, s, timers);
    expect(asks).toBe(1); // asks at once, not after the first interval
    advance(500);
    expect(asks).toBe(2); // the first ask was lost: a second one follows
    answered = true;
    advance(5000);
    expect(asks).toBe(2);
  });
  it('gives up after askTimes asks', () => {
    const { timers, advance } = fakeTimers();
    let asks = 0;
    askUntilAnswered(() => { asks += 1; }, () => false, s, timers);
    advance(60_000);
    expect(asks).toBe(s.askTimes);
  });
  it('stops when told to', () => {
    const { timers, advance } = fakeTimers();
    let asks = 0;
    const stop = askUntilAnswered(() => { asks += 1; }, () => false, s, timers);
    stop();
    advance(5000);
    expect(asks).toBe(1);
  });
});

describe('a press before the text arrives', () => {
  it('waits for the text and resolves true when it comes', async () => {
    const { timers, advance } = fakeTimers();
    let answered = false;
    const done = waitForAnswer(() => answered, 3000, timers);
    advance(400);
    answered = true;
    advance(50);
    await expect(done).resolves.toBe(true);
  });
  it('resolves false after the wait', async () => {
    const { timers, advance } = fakeTimers();
    const done = waitForAnswer(() => false, 3000, timers);
    advance(3100);
    await expect(done).resolves.toBe(false);
  });
});
