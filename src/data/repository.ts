import { decodeSnapshot, emptySnapshot } from '../domain/calendar.ts';
import type { Snapshot } from '../domain/calendar.ts';

export const STORAGE_KEY = 'lifeflow.snapshot.v1';
export type Storage = { getItem: (key: string) => Promise<string | null>; setItem: (key: string, value: string) => Promise<void> };

// Commit only after persistence succeeds. Serialize operations, including hydration,
// so a slow initial read cannot be replaced by an empty automatic save.
export function createRepository(storage: Storage) {
  let current: Snapshot | null = null;
  let pending: Promise<unknown> = Promise.resolve();
  function serialize<T>(operation: () => Promise<T>): Promise<T> {
    const next = pending.then(operation);
    pending = next.catch(() => undefined);
    return next;
  }
  return {
    load: () => serialize(async () => {
      const raw = await storage.getItem(STORAGE_KEY);
      const loaded = raw === null ? emptySnapshot() : decodeSnapshot(raw);
      current = loaded;
      return loaded;
    }),
    update: (change: (snapshot: Snapshot) => Snapshot) => serialize(async () => {
      if (!current) throw new Error('Storage not loaded');
      const next = change(current);
      const raw = JSON.stringify(next);
      decodeSnapshot(raw);
      await storage.setItem(STORAGE_KEY, raw);
      current = next;
      return next;
    }),
  };
}
