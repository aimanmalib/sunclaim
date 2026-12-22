"use client";

import { useState } from "react";
import { cn } from "cn";
import { site } from "@/lib/config";
import { decisions, open, reports, words, type Cause, type Opened } from "@/lib/try-engine.mjs";
import { useT } from "@/components/kit/providers";
import { Timeline } from "@/components/sunclaim/timeline";

const rowClass =
  "relative flex min-h-touch cursor-pointer items-center gap-3 border-t border-foreground py-2 hover:bg-secondary has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ring";

function Dot({ on }: { on: boolean }) {
  return <span aria-hidden="true" className={cn("size-2.5 shrink-0 rounded-full bg-primary transition-opacity motion-reduce:transition-none", on ? "opacity-100" : "opacity-0")} />;
}

/** The ring of the home page's four answers: the accent dot sits on the one that is chosen. */
function Ring({ on }: { on: boolean }) {
  return (
    <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center rounded-full border-2 border-foreground">
      <Dot on={on} />
    </span>
  );
}

function Choice({ name, checked, onChoose, label }: { name: string; checked: boolean; onChoose: () => void; label: string }) {
  return (
    <label className={rowClass}>
      <input type="radio" name={name} checked={checked} onChange={onChoose} className="sr-only" />
      <Ring on={checked} />
      <span className={cn("min-w-0", checked && "font-semibold")}>{label}</span>
    </label>
  );
}

function List({ title, items, id }: { title: string; items: string[]; id: string }) {
  if (items.length === 0) return null;
  return (
    <div data-testid={id}>
      <h3 className="text-xl font-bold">{title}</h3>
      <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 marker:text-foreground">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function Report({ opened }: { opened: Opened }) {
  return (
    <div className="mt-8" data-testid="report">
      <h2 className="text-xl font-bold">{opened.summary}</h2>
      <div className="mt-3 flex flex-col gap-2 wrap-anywhere">
        {opened.lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <dl className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-1 text-sm">
        {opened.facts.map((fact) => (
          <div key={fact.label} className="contents">
            <dt className="text-muted-foreground">{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function TryIt() {
  const { locale, t } = useT();
  const [ref, setRef] = useState(site.tryStart);
  const [cause, setCause] = useState<Cause | null>(null);
  const opened = open(ref, locale, cause);
  const word = words[locale];
  const pick = (next: string) => {
    setRef(next);
    setCause(null); // a new report starts from what its own text says
  };

  return (
    <div className="mt-10 grid items-start gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
      <div className="min-w-0">
        <fieldset className="min-w-0">
          <legend className="text-3xl font-bold tracking-display">{t("try.reports")}</legend>
          <div className="mt-4 border-b border-foreground">
            {reports.map((report) => (
              <Choice key={report.ref} name="report" checked={report.ref === ref} onChoose={() => pick(report.ref)} label={report[locale]} />
            ))}
          </div>
        </fieldset>
        <Report opened={opened} />
      </div>

      <div className="min-w-0">
        <fieldset className="min-w-0">
          <legend className="text-3xl font-bold tracking-display">{word.cause}</legend>
          <p className="mt-2 text-sm text-muted-foreground">{opened.reportCause ? t("try.causeStated", { cause: opened.reportCause }) : t("try.causeMissing")}</p>
          <div className="mt-3 border-b border-foreground">
            {opened.causes.map((option) => (
              <Choice key={option.id} name="cause" checked={option.id === opened.cause} onChoose={() => setCause(option.id)} label={option.label} />
            ))}
          </div>
        </fieldset>

        <section aria-labelledby="try-answer" className="mt-10">
          <h2 id="try-answer" className="text-3xl font-bold tracking-display">
            {t("try.answer")}
          </h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2" data-testid="answers">
            {decisions.map((decision) => {
              const on = decision.id === opened.decision;
              return (
                <li
                  key={decision.id}
                  aria-current={on ? "true" : undefined}
                  className={cn("flex min-w-0 items-center gap-3 rounded-lg border px-3 py-2", on ? "border-foreground bg-accent font-semibold" : "text-muted-foreground")}
                >
                  {/* A dot without the ring: these are answers, not choices. */}
                  <Dot on={on} />
                  <span className="min-w-0">{decision[locale]}</span>
                </li>
              );
            })}
          </ul>
          <p role="status" className="mt-5 text-lg font-semibold" data-testid="headline">
            <span className="sr-only">{opened.decisionLabel}. </span>
            {opened.headline}
          </p>
          {opened.timeline && <Timeline timeline={opened.timeline} installed={word.installed} reported={word.reported} />}
          <div className="mt-8 grid gap-8 sm:grid-cols-2">
            <List id="reasons" title={word.why} items={opened.reasons} />
            <List id="missing" title={opened.missingLabel} items={opened.missing} />
          </div>
          <p className="mt-8 text-sm text-muted-foreground">
            {word.sampleTerms} {t("try.local")}
          </p>
        </section>
      </div>
    </div>
  );
}
