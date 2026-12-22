import type { ReactNode } from "react";
import { cn } from "cn";
import type { Block, Run } from "@/lib/guide";

const text = (runs: Run[]): ReactNode => runs.map((run, i) => <Inline key={i} run={run} />);

function Inline({ run }: { run: Run }) {
  if (typeof run === "string") return run;
  const inner = text(run.content);
  switch (run.type) {
    case "code":
      return <code className="rounded-sm bg-muted px-1 font-mono text-base wrap-anywhere">{inner}</code>;
    case "strong":
      return <strong className="font-semibold">{inner}</strong>;
    case "em":
      return <em>{inner}</em>;
    case "link":
      return (
        <a href={run.href} className="font-semibold underline underline-offset-4">
          {inner}
        </a>
      );
  }
}

/**
 * A table on a laptop; on a phone each row becomes a short labelled list. The roles are spelled out because
 * `display: block` makes browsers drop the table semantics.
 */
function GuideTable({ head, rows }: Extract<Block, { type: "table" }>) {
  return (
    <table role="table" className="block w-full text-base md:table">
      <thead role="rowgroup" className="sr-only md:not-sr-only md:table-header-group">
        <tr role="row">
          {head.map((cell, i) => (
            <th key={i} role="columnheader" scope="col" className="py-2 pr-4 text-left align-bottom font-semibold">
              {text(cell)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup" className="block border-b md:table-row-group">
        {rows.map((row, r) => (
          <tr key={r} role="row" className="block border-t py-3 md:table-row">
            {row.map((cell, c) => (
              <td key={c} role="cell" className={cn("block md:table-cell md:py-3 md:pr-4 md:align-top", c === 0 && "font-semibold", c === 1 && "md:whitespace-nowrap")}>
                {c > 0 && (
                  <span aria-hidden="true" className="text-muted-foreground md:hidden">
                    {text(head[c])}
                    {": "}
                  </span>
                )}
                {text(cell)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function GuideBlock({ block }: { block: Block }) {
  if (block.type === "table") return <GuideTable {...block} />;
  if (block.type === "p") return <p>{text(block.content)}</p>;
  const List = block.type;
  return (
    <List className={cn("flex flex-col gap-3 pl-6 marker:font-semibold", List === "ol" ? "list-decimal" : "list-disc")}>
      {block.items.map((item, i) => (
        <li key={i} className="wrap-anywhere">
          {text(item)}
        </li>
      ))}
    </List>
  );
}

export function GuideBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="flex flex-col gap-4">
      {blocks.map((block, i) => (
        <GuideBlock key={i} block={block} />
      ))}
    </div>
  );
}
