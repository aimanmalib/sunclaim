/// <reference lib="dom" />
// Entry of the "copy-frame" Custom UI resource (bundled by scripts/bina-copy-frame.mjs into resources/copy-frame/).
// Shows one button; the label and the text come from the panel, so every string stays in locales/*.json.
import { events, view } from '@forge/bridge';
import { COPY_READY_EVENT, COPY_TEXT_EVENT, copyText, readPayload, type CopyPayload } from '../frontend/panel/copy-text';

const button = document.getElementById('copy') as HTMLButtonElement;
const status = document.getElementById('status') as HTMLElement;
let current: CopyPayload | null = null;
let resetTimer: ReturnType<typeof setTimeout> | undefined;

const fallback = (text: string): boolean => {
  const area = document.createElement('textarea');
  area.value = text;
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

const show = (payload: CopyPayload) => {
  current = payload;
  button.textContent = payload.labels.copy;
  button.hidden = false;
};

button.addEventListener('click', async () => {
  if (!current) return;
  const ok = await copyText(current.text, { writeText: navigator.clipboard?.writeText.bind(navigator.clipboard), fallback });
  status.textContent = ok ? current.labels.copied : current.labels.failed;
  status.dataset.state = ok ? 'ok' : 'failed';
  clearTimeout(resetTimer);
  if (ok) resetTimer = setTimeout(() => { status.textContent = ''; }, 4000);
});

void view.theme.enable().catch(() => undefined);
void events.on(COPY_TEXT_EVENT, (payload) => {
  const p = readPayload(payload);
  if (p) show(p);
}).then(() => events.emit(COPY_READY_EVENT, null));
