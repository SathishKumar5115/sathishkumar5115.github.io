import { describe, expect, it } from 'vitest';
import { byYear, publishedPosts, readingTime, tagSlug } from '../../src/lib/posts';
import { fenceTitle } from '../../src/lib/code-frame.mjs';

const post = (id: string, date: string, draft = false) => ({ id, data: { date: new Date(date), draft } });
const now = new Date('2026-11-01T00:00:00Z');

describe('publishedPosts', () => {
  it('is empty for no posts', () => {
    expect(publishedPosts([], now)).toEqual([]);
  });
  it('excludes drafts and future-dated posts', () => {
    const out = publishedPosts([post('a', '2026-10-01'), post('b', '2026-10-02', true), post('c', '2026-12-01')], now);
    expect(out.map((p) => p.id)).toEqual(['a']);
  });
  it('includes a post dated exactly now and sorts newest first', () => {
    const out = publishedPosts([post('old', '2026-01-01'), post('now', '2026-11-01T00:00:00Z'), post('mid', '2026-06-01')], now);
    expect(out.map((p) => p.id)).toEqual(['now', 'mid', 'old']);
  });
});

describe('blog helpers', () => {
  it('keeps drafts only when asked (dev and the e2e build), never future posts', () => {
    const all = [post('a', '2026-10-01'), post('b', '2026-10-02', true), post('c', '2026-12-01', true)];
    expect(publishedPosts(all, now, true).map((p) => p.id)).toEqual(['b', 'a']);
  });
  it('reading time is words / 220, rounded up, at least 1', () => {
    expect(readingTime('')).toBe(1);
    expect(readingTime('word '.repeat(220))).toBe(1);
    expect(readingTime('word '.repeat(221))).toBe(2);
  });
  it('groups by year, newest first', () => {
    const g = byYear([post('a', '2026-05-01'), post('b', '2026-01-01'), post('c', '2025-12-31')]);
    expect(g.map((y) => [y.year, y.posts.map((p) => p.id)])).toEqual([[2026, ['a', 'b']], [2025, ['c']]]);
  });
  it('makes tag slugs', () => {
    expect(tagSlug('Agent Loops')).toBe('agent-loops');
    expect(tagSlug('C++')).toBe('c');
  });
  it('reads the code fence title', () => {
    expect(fenceTitle('title="agent/loop.py"')).toBe('agent/loop.py');
    expect(fenceTitle("{1,3} title='a b.ts'")).toBe('a b.ts');
    expect(fenceTitle('')).toBeUndefined();
    expect(fenceTitle(undefined)).toBeUndefined();
  });
});
