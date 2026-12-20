export type Part = [number, number];
export interface Clip {
  id: string;
  fail: string;
  tajuk: string;
  ganti: string[];
  slot: { mula: number; tamat: number };
  langkah: string[];
  mesti_kelihatan: string[];
  buang?: { dari: number; hingga: number; sebab: string }[];
}
export interface Spec {
  tapak: string;
  app: string;
  rakam: { lebar: number; tinggi: number; fps_min: number; fps_maks: number; bunyi: boolean; saat_min: number; saat_maks: number };
  simpan_saat: { min: number; maks: number };
  laju_maks: number;
  pendek_min: number;
  keluar: { folder: string; fps: number; crf: number };
  aturan: string[];
  klip: Clip[];
  catatan: string;
}
export interface Probe {
  streams?: { codec_type: string; width?: number; height?: number; avg_frame_rate?: string; r_frame_rate?: string; duration?: string }[];
  format?: { duration?: string };
}
export interface Note { line: string; parts: Part[] | null; error: string }
export function slotSeconds(clip: Clip): number;
export function rate(text: string | undefined): number;
export function parseNotes(text: string | null, files: string[]): Record<string, Note>;
export function checkClip(spec: Spec, clip: Clip, probe: Probe | null, note: Note | undefined): string[];
export function withoutCuts(parts: Part[], buang?: Clip['buang']): Part[];
export function keptSeconds(parts: Part[]): number;
export function checkFolder(spec: Spec, probes: Record<string, Probe | null>, notesText: string | null): string[];
export function cutArgs(spec: Spec, clip: Clip, parts: Part[], input: string, output: string): string[];
export function clipsDoc(spec: Spec): string;
