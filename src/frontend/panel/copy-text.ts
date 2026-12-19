// The draft dialog's Copy button. UI Kit cannot write to the clipboard, so the button lives in a small Custom UI
// frame (resource "copy-frame"); the panel sends it the edited draft and the button labels over the Events API.
// Pure helpers only, shared by the panel and the frame, so tests cover them without a browser.

/** Panel → frame: the text to copy and the labels to show. */
export const COPY_TEXT_EVENT = 'sunclaim:draft-copy-text';
/** Frame → panel: the frame has subscribed and wants the current text (it may load after the first send). */
export const COPY_READY_EVENT = 'sunclaim:draft-copy-ready';

export interface CopyLabels {
  copy: string;
  copied: string;
  failed: string;
}

export interface CopyPayload {
  text: string;
  labels: CopyLabels;
}

/** What lands on the clipboard: the subject, a blank line, then the message, both as the person edited them. */
export const draftCopyText = (subject: string, body: string): string => `${subject.trim()}\n\n${body.replace(/\s+$/, '')}`;

/** The three button labels from a locale table (locales/*.json). The frame uses them before the panel's payload arrives. */
export const copyLabels = (t: Record<string, string>): CopyLabels => ({
  copy: t['panel.draft_copy'] ?? 'Copy', copied: t['panel.draft_copied'] ?? 'Copied', failed: t['panel.draft_copy_failed'] ?? '',
});

export function copyPayload(t: Record<string, string>, subject: string, body: string): CopyPayload {
  return { text: draftCopyText(subject, body), labels: copyLabels(t) };
}

/** Accepts only a well-formed payload; anything else on the shared event bus is ignored. */
export function readPayload(value: unknown): CopyPayload | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Partial<CopyPayload>;
  const l = v.labels as Partial<CopyLabels> | undefined;
  if (typeof v.text !== 'string' || !l || typeof l.copy !== 'string' || typeof l.copied !== 'string' || typeof l.failed !== 'string') return null;
  return { text: v.text, labels: { copy: l.copy, copied: l.copied, failed: l.failed } };
}

export interface ClipboardWays {
  /** navigator.clipboard.writeText, when the browser offers it. */
  writeText?: (text: string) => Promise<void>;
  /** Select a hidden text area and run the copy command; true when the browser says it copied. */
  fallback: (text: string) => boolean;
}

/** Tries the Clipboard API, then the copy command. Resolves true only when one of them reports success. */
export async function copyText(text: string, ways: ClipboardWays): Promise<boolean> {
  if (ways.writeText) {
    try {
      await ways.writeText(text);
      return true;
    } catch {
      // Clipboard API refused (permissions policy or no focus): try the copy command.
    }
  }
  try {
    return ways.fallback(text);
  } catch {
    return false;
  }
}
