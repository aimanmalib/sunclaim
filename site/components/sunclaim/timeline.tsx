import { cn } from "cn";
import type { Opened } from "@/lib/try-engine.mjs";

const percent = (share: number) => `${share * 100}%`;

/**
 * Both warranties from the install date, on one scale, with the day the fault was reported drawn through them: a bar
 * that reaches past the line still covers the fault. The bar of the warranty that pays takes the accent.
 */
export function Timeline({ timeline, installed, reported }: { timeline: NonNullable<Opened["timeline"]>; installed: string; reported: string }) {
  return (
    <div className="mt-6" data-testid="timeline">
      <dl className="flex flex-col gap-4">
        {timeline.warranties.map((warranty) => (
          <div key={warranty.id} data-testid={`warranty-${warranty.id}`} data-pays={warranty.pays}>
            <div className="flex flex-wrap justify-between gap-x-4">
              <dt>{warranty.label}</dt>
              <dd className="font-semibold tabular-nums">{warranty.value}</dd>
            </div>
            <div aria-hidden="true" className="relative mt-2 h-5">
              <span className="absolute inset-x-0 top-1/2 border-t border-foreground" />
              <span
                className={cn("absolute inset-y-1 left-0 rounded-sm border border-foreground", warranty.pays ? "bg-primary" : warranty.active ? "bg-foreground" : "bg-background")}
                style={{ width: percent(warranty.to) }}
              />
              <span className="absolute inset-y-0 w-1.5 -translate-x-1/2 border-x-2 border-background bg-foreground" style={{ left: percent(timeline.at) }} />
            </div>
          </div>
        ))}
      </dl>
      <dl className="mt-3 flex flex-wrap justify-between gap-x-6 gap-y-1 text-sm">
        <div className="flex gap-2">
          <dt className="text-muted-foreground">{installed}</dt>
          <dd className="tabular-nums">{timeline.installed}</dd>
        </div>
        <div className="flex items-baseline gap-2">
          <dt className="flex items-center gap-2 text-muted-foreground">
            <span aria-hidden="true" className="h-3 w-0.5 bg-foreground" />
            {reported}
          </dt>
          <dd className="tabular-nums">{timeline.reported}</dd>
        </div>
      </dl>
    </div>
  );
}
