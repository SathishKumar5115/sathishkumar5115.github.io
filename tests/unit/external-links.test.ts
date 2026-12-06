import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// External links go through Ext.astro, so each one gets target, rel, ↗ and the hidden "(opens in a new tab)" (Tech Spec v8, 6.2).
function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

describe('target="_blank" only in Ext.astro', () => {
  const list = files('src').filter((f) => /\.(astro|ts|tsx|md|mdx|mjs)$/.test(f) && !f.endsWith(join('components', 'Ext.astro')));
  for (const f of list) {
    it(f, () => {
      expect(readFileSync(f, 'utf8')).not.toMatch(/_blank/);
    });
  }
});
