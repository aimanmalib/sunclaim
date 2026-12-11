import { site } from "@/lib/config";

// The scene drawn for this entry: a low sun over a rooftop array, one panel cracked. It mirrors the mark (sun over a panel).
// Geometry is a 3 × 2 grid of skewed panels in a 480 × 300 box; which panel is faulty comes from data/site.json.
const COLS = [40, 166, 292];
const ROWS = [118, 196];
const W = 118;
const H = 70;
const SKEW = 26;

const panel = (x: number, y: number) => `${x + SKEW},${y} ${x + SKEW + W},${y} ${x + W},${y + H} ${x},${y + H}`;
// Cell dividers: two across the width, one down the middle of the height, following the skew.
const dividers = (x: number, y: number) => [
  ...[1, 2].map((i) => [x + SKEW + (W * i) / 3, y, x + (W * i) / 3, y + H]),
  [x + SKEW / 2, y + H / 2, x + SKEW / 2 + W, y + H / 2],
];

export function Rooftop({ label }: { label: string }) {
  const cells = ROWS.flatMap((y) => COLS.map((x) => ({ x, y })));
  return (
    <svg viewBox="0 0 480 300" role="img" aria-label={label} className="block h-auto w-full">
      <circle cx="408" cy="58" r="36" className="fill-primary" />
      {cells.map(({ x, y }, i) => {
        const faulty = i === site.faultyPanel;
        return (
          <g key={`${x}-${y}`}>
            <polygon points={panel(x, y)} className={faulty ? "fill-accent stroke-primary" : "fill-foreground"} strokeWidth={faulty ? 3 : 0} />
            {dividers(x, y).map(([x1, y1, x2, y2]) => (
              <line key={`${x1}-${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} className={faulty ? "stroke-primary" : "stroke-background"} strokeWidth={2} />
            ))}
            {faulty && (
              <polyline
                points={`${x + SKEW + 30},${y + 6} ${x + SKEW + 46},${y + 26} ${x + SKEW + 34},${y + 38} ${x + SKEW + 52},${y + 64}`}
                fill="none"
                className="stroke-foreground"
                strokeWidth={3}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            )}
          </g>
        );
      })}
      <rect x="16" y="280" width="448" height="6" rx="3" className="fill-foreground" />
    </svg>
  );
}

/**
 * The four answers. One accent dot walks through them (CSS `route-dot`, opacity only) to say "the answer depends on the fault";
 * with reduced motion the first stays lit and nothing moves.
 */
export function Routes({ caption, labels }: { caption: string; labels: string[] }) {
  return (
    <div>
      <p className="font-semibold">{caption}</p>
      <ul className="mt-3 border-b border-foreground">
        {labels.map((text, i) => (
          <li key={text} className="flex items-center gap-3 border-t border-foreground py-3 text-lg">
            <span aria-hidden="true" className="relative grid size-4 shrink-0 place-items-center rounded-full border-2 border-foreground">
              <span className="route-dot size-2.5 rounded-full bg-primary" style={{ animationDelay: `calc(var(--route-step) * ${i})` }} />
            </span>
            {text}
          </li>
        ))}
      </ul>
    </div>
  );
}
