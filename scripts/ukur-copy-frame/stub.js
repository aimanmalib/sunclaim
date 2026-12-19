// Stand-in for the Forge Custom UI bridge, for scripts/ukur-copy-frame.mjs only (never deployed).
// The "panel" answers a ready event after ANSWER_MS, but only once it is listening (from PANEL_FROM_MS on);
// earlier asks are lost, as the Events API does not keep events for later listeners.
(() => {
  const q = new URLSearchParams(location.search);
  const PANEL_FROM_MS = Number(q.get('panelFrom') || 0);
  const ANSWER_MS = Number(q.get('answer') || 300);
  const SUBSCRIBE_MS = Number(q.get('subscribe') || 100);
  const listeners = [];
  const payload = { text: 'Subject\n\nMessage', labels: { copy: 'Copy', copied: 'Copied', failed: 'Could not copy.' } };
  const later = (ms, value) => new Promise((r) => setTimeout(() => r(value), ms));
  window.__asks = 0;
  window.__bridge = {
    callBridge: (name, args) => {
      if (name === 'on') { listeners.push(args); return later(SUBSCRIBE_MS, { unsubscribe() {} }); }
      if (name === 'emit') {
        window.__asks += 1;
        if (args.event === 'sunclaim:draft-copy-ready' && performance.now() >= PANEL_FROM_MS) {
          setTimeout(() => listeners.filter((l) => l.event === 'sunclaim:draft-copy-text').forEach((l) => l.callback(payload)), ANSWER_MS);
        }
        return Promise.resolve();
      }
      if (name === 'getContext') return later(200, { locale: 'en-GB' });
      return Promise.resolve();
    },
  };
})();
