import { afterEach, describe, expect, it, vi } from 'vitest';

// 名前を r108 から da108 に変える前の保存キーから、進捗を引き継げるか
describe('旧キーからの引き継ぎ', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  function stubStorage(init: Record<string, string>) {
    const store = new Map(Object.entries(init));
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    });
    return store;
  }

  it('新しいキーがなければ r108.v1 を読み、以後は da108.v1 に保存する', async () => {
    const old = { version: 1, steps: { '001': { done: true, exercises: { a: true }, code: {} } }, localCodes: {} };
    const store = stubStorage({ 'r108.v1': JSON.stringify(old) });
    const p = await import('../../src/store/progress');
    expect(p.getProgress().steps['001'].done).toBe(true);
    p.recordResult('002', 'a', true, ['a']);
    const saved = JSON.parse(store.get('da108.v1') ?? '{}');
    expect(saved.steps['001'].done).toBe(true);
    expect(saved.steps['002'].done).toBe(true);
  });

  it('新しいキーがあれば、そちらを優先する', async () => {
    const mk = (id: string) => JSON.stringify({ version: 1, steps: { [id]: { done: true, exercises: {}, code: {} } }, localCodes: {} });
    stubStorage({ 'r108.v1': mk('001'), 'da108.v1': mk('003') });
    const p = await import('../../src/store/progress');
    expect(Object.keys(p.getProgress().steps)).toEqual(['003']);
  });
});
