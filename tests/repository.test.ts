import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRepository, STORAGE_KEY } from '../src/data/repository.ts';
import type { Storage } from '../src/data/repository.ts';
import { emptySnapshot } from '../src/domain/calendar.ts';

test('never writes during initial load and survives a new repository instance', async () => {
  let raw: string | null = null;
  let writes = 0;
  const storage: Storage = { getItem: async () => raw, setItem: async (key, value) => { assert.equal(key, STORAGE_KEY); writes++; raw = value; } };
  const repo = createRepository(storage);
  await assert.rejects(repo.update((value) => value), /not loaded/);
  assert.deepEqual(await repo.load(), emptySnapshot());
  assert.equal(writes, 0);
  await repo.update((value) => ({ ...value, preferences: { ...value.preferences, language: 'en' } }));
  assert.equal((await createRepository(storage).load()).preferences.language, 'en');
});

test('unreadable data stays intact and can be retried after a read failure', async () => {
  let raw = '{broken';
  let writes = 0;
  const repo = createRepository({ getItem: async () => raw, setItem: async () => { writes++; } });
  await assert.rejects(repo.load());
  await assert.rejects(repo.update((value) => value));
  assert.equal(raw, '{broken');
  assert.equal(writes, 0);
  raw = JSON.stringify(emptySnapshot());
  assert.deepEqual(await repo.load(), emptySnapshot());
});

test('failed writes do not commit, later updates keep the last persisted state', async () => {
  let fail = true;
  let raw: string | null = null;
  const repo = createRepository({ getItem: async () => raw, setItem: async (_, value) => { if (fail) throw new Error('disk full'); raw = value; } });
  await repo.load();
  await assert.rejects(repo.update((value) => ({ ...value, preferences: { ...value.preferences, language: 'en' } })), /disk full/);
  fail = false;
  const saved = await repo.update((value) => ({ ...value, preferences: { ...value.preferences, theme: 'dark' } }));
  assert.equal(saved.preferences.language, 'fr');
  assert.equal(saved.preferences.theme, 'dark');
});

test('queued writes read the last committed snapshot rather than overwriting each other', async () => {
  const repo = createRepository({ getItem: async () => null, setItem: async () => {} });
  await repo.load();
  const first = repo.update((value) => ({ ...value, preferences: { ...value.preferences, language: 'en' } }));
  const second = repo.update((value) => ({ ...value, preferences: { ...value.preferences, theme: 'dark' } }));
  await first;
  assert.deepEqual((await second).preferences, { language: 'en', theme: 'dark', dateFormat: 'dmy' });
});

test('an update requested during slow hydration waits and keeps the stored preferences', async () => {
  const seed = emptySnapshot();
  seed.preferences.language = 'en';
  let finishRead: (value: string) => void = () => {};
  let writes = 0;
  const read = new Promise<string>((resolve) => { finishRead = resolve; });
  const repo = createRepository({ getItem: () => read, setItem: async () => { writes++; } });
  const loading = repo.load();
  const saving = repo.update((value) => ({ ...value, preferences: { ...value.preferences, theme: 'dark' } }));
  assert.equal(writes, 0);
  finishRead(JSON.stringify(seed));
  await loading;
  const result = await saving;
  assert.equal(result.preferences.language, 'en');
  assert.equal(result.preferences.theme, 'dark');
  assert.equal(writes, 1);
});
