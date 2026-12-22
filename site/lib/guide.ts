import raw from "@/data/judge-guide.json";

// The judge guide, generated from docs/JUDGES.md by scripts/jana-panduan.mjs (repository root).
export type Run = string | { type: "code" | "strong" | "em" | "link"; href?: string; content: Run[] };
export type Block =
  | { type: "p"; content: Run[] }
  | { type: "ol" | "ul"; items: Run[][] }
  | { type: "table"; head: Run[][]; rows: Run[][][] };

export const guide = raw as unknown as {
  lang: string;
  minutes: number;
  intro: Block[];
  sections: { id: string; title: string; blocks: Block[] }[];
};
