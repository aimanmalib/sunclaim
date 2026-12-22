export type Run = string | { type: 'code' | 'strong' | 'em' | 'link'; href?: string; content: Run[] };
export function runs(text: string): Run[];
export function convert(markdown: string): {
  lang: string;
  minutes: number;
  intro: unknown[];
  sections: { id: string; title: string; blocks: unknown[] }[];
};
export function render(markdown: string): string;
