/// <reference lib="dom" />
// Entry of the "copy-frame" Custom UI resource (bundled by scripts/bina-copy-frame.mjs into resources/copy-frame/).
// Shows one button as soon as the frame runs, with labels from locales/*.json; the panel sends the edited draft over
// the Events API, and the frame keeps asking until it arrives (ADR 0025).
import { events, view } from '@forge/bridge';
import settingsJson from '../../config/copy-frame.json';
import { messagesFor } from '../i18n';
import { COPY_READY_EVENT, COPY_TEXT_EVENT, copyLabels, copyText, readPayload, type CopyLabels } from '../frontend/panel/copy-text';
import { askSettings, askUntilAnswered, waitForAnswer } from './handshake';

const settings = askSettings(settingsJson);
const button = document.getElementById('copy') as HTMLButtonElement;
const status = document.getElementById('status') as HTMLElement;
let labels: CopyLabels = copyLabels(messagesFor(navigator.language));
let text: string | null = null;
let fromPanel = false;
let resetTimer: ReturnType<typeof setTimeout> | undefined;

// Milliseconds since the frame document started, kept on <body data-timing> so a site run can read them.
const timing: Record<string, number> = {};
const mark = (name: string) => {
  if (timing[name] !== undefined) return;
  timing[name] = Math.round(performance.now());
  document.body.dataset.timing = JSON.stringify(timing);
};

const paint = () => {
  button.textContent = labels.copy;
  button.hidden = false;
};

paint();
mark('button');

const fallback = (value: string): boolean => {
  const area = document.createElement('textarea');
  area.value = value;
  area.setAttribute('readonly', '');
  area.className = 'offscreen';
  document.body.appendChild(area);
  area.select();
  try {
    return document.execCommand('copy');
  } finally {
    area.remove();
  }
};

const ask = () => { void events.emit(COPY_READY_EVENT, null).catch(() => undefined); };

button.addEventListener('click', async () => {
  if (text === null) {
    ask();
    await waitForAnswer(() => text !== null, settings.waitOnPressMs);
  }
  const ok = text !== null && await copyText(text, { writeText: navigator.clipboard?.writeText.bind(navigator.clipboard), fallback });
  status.textContent = ok ? labels.copied : labels.failed;
  status.dataset.state = ok ? 'ok' : 'failed';
  clearTimeout(resetTimer);
  if (ok) resetTimer = setTimeout(() => { status.textContent = ''; }, 4000);
});

void view.theme.enable().catch(() => undefined);
void view.getContext().then((context) => {
  if (fromPanel || !context?.locale) return;
  labels = copyLabels(messagesFor(context.locale));
  paint();
}).catch(() => undefined);

void events.on(COPY_TEXT_EVENT, (payload) => {
  const p = readPayload(payload);
  if (!p) return;
  text = p.text;
  labels = p.labels;
  fromPanel = true;
  paint();
  mark('text');
}).then(() => {
  mark('subscribed');
  askUntilAnswered(ask, () => text !== null, settings);
});
