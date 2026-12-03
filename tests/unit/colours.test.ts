import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Components and pages use colour tokens only (Tech Spec v7, section 3.1), so every theme applies everywhere.
function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

describe('no hard-coded colours outside tokens.css', () => {
  const roots = ['src/components', 'src/pages', 'src/layouts', 'src/styles/components.css', 'src/styles/chrome.css', 'src/styles/pages.css'];
  const list = roots.flatMap((r) => (statSync(r).isDirectory() ? files(r) : [r])).filter((f) => /\.(astro|css|ts)$/.test(f));
  for (const f of list) {
    it(f, () => {
      const src = readFileSync(f, 'utf8').replace(/href="#[^"]*"/g, '').replace(/aria-controls="[^"]*"/g, '');
      expect(src.match(/#[0-9a-fA-F]{3,8}\b(?![\w-])/g) ?? []).toEqual([]);
    });
  }
});
