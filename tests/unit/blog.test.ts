import { describe, expect, it } from 'vitest';
import { stream, streamYears } from '../../src/lib/stream';
import { notes, noteDate } from '../../src/data/notes';

const post = (id: string, date: string, tags: string[] = []) => ({ id, data: { title: id, date: new Date(date), tags } });
const title = (s: string) => s.toUpperCase();
const tagHref = (t: string) => `/blog/tags/${t}/`;

describe('blog stream', () => {
  it('merges posts and notes newest first; a post leads its month; a year-only note ends its year', () => {
    const s = stream(
      [post('p1', '2026-11-20T00:00:00Z', ['agents']), post('p0', '2025-03-02T00:00:00Z')],
      [{ date: '2026-11', text: 'n-nov', project: 'yant' }, { date: '2026', text: 'n-year' }, { date: '2026-01', text: 'n-jan' }, { date: '2025', text: 'n-2025' }],
      title, tagHref,
    );
    expect(s.map((i) => i.title)).toEqual(['p1', 'n-nov', 'n-jan', 'n-year', 'p0', 'n-2025']);
    expect(s[0]).toMatchObject({ kind: 'post', year: '2026', month: 'Nov', href: '/blog/p1/', tag: { label: 'agents', href: '/blog/tags/agents/' } });
    expect(s[1]).toMatchObject({ kind: 'note', month: 'Nov', tag: { label: 'YANT', href: '/projects/yant/' } });
    expect(s[1].href).toBeUndefined();
    expect(s[3]).toMatchObject({ month: '', tag: undefined });
  });
  it('groups by year in order', () => {
    const s = stream([], [{ date: '2026-02', text: 'a' }, { date: '2025-05', text: 'b' }, { date: '2026-01', text: 'c' }], title, tagHref);
    expect(streamYears(s).map((y) => [y.year, y.items.map((i) => i.title)])).toEqual([['2026', ['a', 'c']], ['2025', ['b']]]);
  });
});

describe('notes data', () => {
  it('is newest first with valid dates', () => {
    for (const n of notes) expect(n.date).toMatch(/^\d{4}(-(0[1-9]|1[0-2]))?$/);
    const keys = notes.map((n) => (n.date.length === 4 ? `${n.date}-00` : n.date));
    expect([...keys].sort().reverse()).toEqual(keys);
  });
  it('formats dates as on the canvas', () => {
    expect(noteDate('2026-12')).toBe('Dec 2026');
    expect(noteDate('2025')).toBe('2025');
  });
});
