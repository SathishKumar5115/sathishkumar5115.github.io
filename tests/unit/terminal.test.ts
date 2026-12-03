import { describe, expect, it } from 'vitest';
import { append, complete, run, whoami, MAX_LINES, type Ctx } from '../../src/lib/terminal';

const ctx: Ctx = {
  intro: [{ k: 'name', v: 'Sathishkumar R' }],
  projects: [{ slug: 'craft', title: 'CRAFT' }, { slug: 'ouroboros', title: 'Ouroboros' }, { slug: 'warehouse-intrusion-detection', title: 'Warehouse Intrusion Detection' }, { slug: 'this-site', title: 'This site' }],
  aliases: { warehouse: 'warehouse-intrusion-detection' },
  now: [{ k: 'building', v: 'Groundwork' }],
  contact: [{ k: 'github', v: 'SathishKumar5115' }],
};
const values = (r: ReturnType<typeof run>) => r.lines.map((l) => l.v);

describe('terminal', () => {
  it('whoami prints the intro after the prompt', () => {
    expect(whoami(ctx)).toEqual([{ k: '$', v: 'whoami', tone: 'cmd' }, { k: 'name', v: 'Sathishkumar R' }]);
    expect(run('whoami', ctx).lines).toEqual(whoami(ctx));
  });
  it('help lists every command', () => {
    expect(run('help', ctx).lines.map((l) => l.k)).toEqual(['$', 'whoami', 'ls', 'open <name>', 'now', 'contact', 'clear']);
  });
  it('ls lists projects from the site data, using short names', () => {
    expect(values(run('ls', ctx))[1]).toBe('craft  ouroboros  warehouse  this-site');
  });
  it('now and contact answer from data', () => {
    expect(values(run('NOW', ctx))).toEqual(['NOW', 'Groundwork']);
    expect(values(run(' contact ', ctx))).toEqual(['contact', 'SathishKumar5115']);
  });
  it('open finds a project by slug, alias, title or unique prefix and navigates', () => {
    expect(run('open craft', ctx).navigate).toBe('/projects/craft/');
    expect(run('open warehouse', ctx).navigate).toBe('/projects/warehouse-intrusion-detection/');
    expect(run('open this site', ctx).navigate).toBe('/projects/this-site/');
    expect(run('open ouro', ctx).navigate).toBe('/projects/ouroboros/');
    expect(run('open ouro', ctx).lines[1]).toEqual({ v: 'opening /projects/ouroboros/ …', tone: 'ok' });
  });
  it('open refuses unknown or missing names without navigating', () => {
    const r = run('open nothing', ctx);
    expect(r.navigate).toBeUndefined();
    expect(r.lines[1]).toEqual({ v: 'no project called nothing. Try ls.', tone: 'err' });
    expect(values(run('open', ctx))[1]).toMatch(/usage/);
  });
  it('unknown commands suggest help; empty input only echoes', () => {
    expect(values(run('sudo rm -rf /', ctx))[1]).toBe('command not found: sudo rm -rf /. Type help.');
    expect(run('   ', ctx).lines).toHaveLength(1);
  });
  it('caps input length', () => {
    expect(run('x'.repeat(500), ctx).lines[0].v).toHaveLength(80);
  });
  it('clear empties the log; the log is bounded', () => {
    expect(append([{ v: 'a' }], run('clear', ctx))).toEqual([]);
    const big = Array.from({ length: 500 }, (_, i) => ({ v: String(i) }));
    expect(append(big, run('ls', ctx))).toHaveLength(MAX_LINES);
  });
  it('Tab completes commands and project names when there is one match', () => {
    expect(complete('wh', ctx)).toBe('whoami');
    expect(complete('o', ctx)).toBe('open ');
    expect(complete('c', ctx)).toBe('c'); // clear, contact
    expect(complete('open cr', ctx)).toBe('open craft');
    expect(complete('open ware', ctx)).toBe('open warehouse');
    expect(complete('open zzz', ctx)).toBe('open zzz');
  });
});
