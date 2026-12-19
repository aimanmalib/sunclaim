// Timing helpers for the Copy frame, kept free of the browser and of @forge/bridge so tests can drive them.
// The Events API does not keep events for listeners that subscribe later, so the frame keeps asking until the
// panel answers instead of asking once (ADR 0025).

export interface AskSettings {
  askEveryMs: number;
  askTimes: number;
  waitOnPressMs: number;
}

export interface Timers {
  set: (fn: () => void, ms: number) => unknown;
  clear: (id: unknown) => void;
}

export const browserTimers: Timers = {
  set: (fn, ms) => setTimeout(fn, ms),
  clear: (id) => clearTimeout(id as ReturnType<typeof setTimeout>),
};

/** Reads the settings from config, with safe bounds; a broken value falls back to the default. */
export function askSettings(raw: Partial<Record<keyof AskSettings, unknown>>): AskSettings {
  const num = (v: unknown, dflt: number, min: number, max: number) =>
    typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? v : dflt;
  return {
    askEveryMs: num(raw.askEveryMs, 500, 100, 10_000),
    askTimes: num(raw.askTimes, 60, 1, 1_000),
    waitOnPressMs: num(raw.waitOnPressMs, 3_000, 0, 10_000),
  };
}

/** Calls ask() now and then every askEveryMs until answered() is true or askTimes asks were made. Returns a stop. */
export function askUntilAnswered(ask: () => void, answered: () => boolean, s: AskSettings, timers: Timers = browserTimers): () => void {
  let made = 0;
  let id: unknown;
  let stopped = false;
  const tick = () => {
    if (stopped || answered() || made >= s.askTimes) return;
    made += 1;
    ask();
    id = timers.set(tick, s.askEveryMs);
  };
  tick();
  return () => { stopped = true; timers.clear(id); };
}

/** Resolves true as soon as answered() is true, checking every 50 ms; false after ms. */
export function waitForAnswer(answered: () => boolean, ms: number, timers: Timers = browserTimers): Promise<boolean> {
  return new Promise((resolve) => {
    let waited = 0;
    const check = () => {
      if (answered()) return resolve(true);
      if (waited >= ms) return resolve(false);
      waited += 50;
      timers.set(check, 50);
    };
    check();
  });
}
