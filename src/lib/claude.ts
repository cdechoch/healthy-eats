/** The parts of the claude.ai page runtime this app uses. All of it is absent when the app is hosted elsewhere. */
export interface Snap { exists: boolean; id?: string; data(): Record<string, unknown>; metadata?: { fromCache?: boolean } }
export interface DocRef { get(): Promise<Snap>; set(v: object): Promise<unknown>; delete(): Promise<unknown> }
export interface Db { doc(path: string): DocRef; collection(path: string): { get(): Promise<{ docs: Snap[]; metadata?: { fromCache?: boolean } }> } }
export interface Sample {
  json(input: string, opts?: { images?: Blob[]; signal?: AbortSignal; modelTier?: 'quick' | 'default' | 'complex'; cache?: boolean }): Promise<unknown>;
  limits(): Promise<{ images?: boolean }>;
}
interface Runtime { use(name: string): Promise<unknown>; hot?: { snapshot?(f: () => unknown): void; ready?(f: (d: Record<string, unknown>) => void): void; data?: Record<string, unknown> } }
declare global { interface Window { claude?: Runtime } }

export const hosted = () => typeof window !== 'undefined' && typeof window.claude?.use === 'function';
export async function useCapability<T>(name: string): Promise<T | null> {
  try { return hosted() ? ((await window.claude!.use(name)) as T | null) : null; } catch { return null; }
}
