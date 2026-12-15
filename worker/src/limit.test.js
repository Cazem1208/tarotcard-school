// @vitest-environment node
import { left, spend } from './limit';
import { LIMITS } from './config';

const fakeKv = () => { const m = new Map(); return { m, get: async k => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); } }; };
const day = (d, h = 12) => new Date(Date.UTC(2026, 11, d, h));

describe('daily limit', () => {
  it('starts at 15', async () => { expect(await left(fakeKv(), 'a', day(16))).toBe(LIMITS.perDay); expect(LIMITS.perDay).toBe(15); });

  it('each spend lowers it by one', async () => {
    const kv = fakeKv();
    expect(await spend(kv, 'a', day(16))).toBe(14);
    expect(await spend(kv, 'a', day(16))).toBe(13);
    expect(await left(kv, 'a', day(16))).toBe(13);
  });

  it('never goes below zero', async () => {
    const kv = fakeKv();
    for (let i = 0; i < 20; i++) await spend(kv, 'a', day(16));
    expect(await left(kv, 'a', day(16))).toBe(0);
  });

  it('a new UTC day starts again at 15', async () => {
    const kv = fakeKv();
    await spend(kv, 'a', day(16, 23));
    expect(await left(kv, 'a', day(17, 0))).toBe(15);
  });

  it('different visitors are counted apart', async () => {
    const kv = fakeKv();
    await spend(kv, 'a', day(16));
    expect(await left(kv, 'b', day(16))).toBe(15);
  });

  it('a missing or garbled stored value counts as zero used', async () => {
    const kv = fakeKv();
    kv.m.set('u:a:2026-12-16', 'not a number');
    expect(await left(kv, 'a', day(16))).toBe(15);
    kv.m.set('u:a:2026-12-16', '-4');
    expect(await left(kv, 'a', day(16))).toBe(15);
  });

  it('expires the stored count after two days', async () => {
    let seen;
    const kv = { get: async () => null, put: async (k, v, o) => { seen = o; } };
    await spend(kv, 'a', day(16));
    expect(seen).toEqual({ expirationTtl: 172800 });
  });
});
