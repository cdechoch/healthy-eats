import type { LabelDraft } from './labelReader';

/** Work in progress that should survive a page refresh: an unsent label form. */
export const session: { draft: LabelDraft | null; upc: string } = { draft: null, upc: '' };
export function restoreSession(d: Record<string, unknown>) {
  if (d.draft && typeof d.draft === 'object') session.draft = d.draft as LabelDraft;
  if (typeof d.upc === 'string') session.upc = d.upc;
}
