import type { ReactNode } from "react";

export type Fact = { id: string; title: string; body: ReactNode };

/**
 * Short sections under the first screen: one ruled row each, heading left and text right on a laptop, stacked on a
 * phone. The same ink rules as the four answers, so the page reads as one drawing, not a stack of cards.
 */
export function Facts({ items }: { items: Fact[] }) {
  return (
    <div className="mx-auto mt-section max-w-content px-5 sm:px-8">
      <div className="border-b border-foreground">
        {items.map((item) => (
          <section key={item.id} aria-labelledby={`fact-${item.id}`} data-testid={`fact-${item.id}`} className="grid gap-2 border-t border-foreground py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-10 md:py-8">
            <h2 id={`fact-${item.id}`} className="text-3xl font-bold tracking-display">
              {item.title}
            </h2>
            <div className="min-w-0 max-w-prose text-lg">{item.body}</div>
          </section>
        ))}
      </div>
    </div>
  );
}
