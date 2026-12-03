import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { assertProjects, featuredProjects, neighbours, sortProjects } from '../../src/lib/project-order';

const p = (id: string, rank: number, featured?: number, repo?: string) => ({ id, data: { rank, featured, home: featured ? {} : undefined, links: { repo } } });
const ok = [p('a', 3, 2), p('b', 1, 1), p('c', 2), p('d', 4, 3)];

describe('project helpers', () => {
  it('sorts by rank without mutating the input', () => {
    expect(sortProjects(ok).map((x) => x.id)).toEqual(['b', 'c', 'a', 'd']);
    expect(ok[0].id).toBe('a');
  });
  it('returns the Home projects in their featured order', () => {
    expect(featuredProjects(ok).map((x) => x.id)).toEqual(['b', 'a', 'd']);
  });
  it('accepts valid data', () => {
    expect(() => assertProjects(ok)).not.toThrow();
  });
  it('rejects duplicate ranks', () => {
    expect(() => assertProjects([...ok, p('e', 1)])).toThrow(/unique/);
  });
  it('needs featured 1, 2 and 3 exactly once', () => {
    expect(() => assertProjects([p('a', 1, 1), p('b', 2, 2)])).toThrow(/Exactly 3/);
    expect(() => assertProjects([p('a', 1, 1), p('b', 2, 2), p('c', 3, 2)])).toThrow(/Exactly 3/);
  });
  it('refuses a repository link on a private project', () => {
    expect(() => assertProjects([...ok.slice(0, 3), p('yant', 9, 3, 'https://github.com/x/yant')])).toThrow(/private/);
  });
  it('needs Home copy for featured projects', () => {
    expect(() => assertProjects([p('a', 1, 1), p('b', 2, 2), { id: 'c', data: { rank: 3, featured: 3, links: {} } }])).toThrow(/home: block/);
  });
  it('finds neighbours at the ends of the list', () => {
    expect(neighbours([1, 2, 3], 0)).toEqual({ prev: undefined, next: 2 });
    expect(neighbours([1, 2, 3], 2)).toEqual({ prev: 2, next: undefined });
  });
});

describe('project content', () => {
  const dir = 'src/content/projects';
  const files = readdirSync(dir).filter((f) => f.endsWith('.md'));
  it('has the 13 launch projects', () => {
    expect(files).toHaveLength(13);
  });
  for (const f of files) {
    it(`${f} names a preview component that exists`, () => {
      const preview = readFileSync(`${dir}/${f}`, 'utf8').match(/^preview: (\S+)$/m)?.[1];
      expect(preview, 'preview').toBeTruthy();
      expect(existsSync(`src/components/previews/${preview}.astro`)).toBe(true);
    });
  }
});
