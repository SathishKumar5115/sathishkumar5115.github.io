import { describe, expect, it } from 'vitest';
import { complete, run, HELP, OPENING, type Ctx } from '../../src/lib/terminal';

const ctx: Ctx = {
  whoami: 'Sathishkumar R. Student.',
  projects: ['craft', 'yant', 'groundwork', 'retro', 'gha-bfp', 'foodindex', 'ouroboros', 'warehouse-intrusion-detection'].map((slug) => ({ slug, title: slug })),
  aliases: { warehouse: 'warehouse-intrusion-detection' },
  now: { building: 'YANT, web novel translation', learning: 'agent loops, MCP, evals' },
  resume: '/resume.pdf',
};
const values = (raw: string) => run(raw, ctx).lines.map((l) => l.v);

describe('terminal', () => {
  it('echoes the command first, as typed', () => {
    expect(run(' WhoAmI ', ctx).lines[0]).toEqual({ v: 'WhoAmI', tone: 'cmd' });
  });
  it('whoami and now answer from data', () => {
    expect(values('whoami')).toEqual(['whoami', 'Sathishkumar R. Student.']);
    expect(values('now')).toEqual(['now', 'building  YANT, web novel translation', 'learning  agent loops, MCP, evals']);
  });
  it('help lists every command in two dim lines', () => {
    expect(run('help', ctx).lines.slice(1)).toEqual(HELP.map((v) => ({ v, tone: 'dim' })));
  });
  it('ls shows four projects, two more and a count, with short names', () => {
    const r = run('ls projects/', ctx);
    expect(r.lines.slice(1)).toEqual([
      { v: 'craft/  yant/  groundwork/  retro/', tone: 'list' },
      { v: 'gha-bfp/  foodindex/  +2 more', tone: 'list' },
    ]);
    expect(values('ls').slice(1)).toEqual(values('ls projects/').slice(1));
  });
  it('contact and cat contact print the contact links line', () => {
    expect(run('cat contact', ctx).lines[1]).toEqual({ v: 'email · github · linkedin', tone: 'out', contact: true });
    expect(run('contact', ctx).lines[1].contact).toBe(true);
  });
  it('projects and blog navigate; search opens search; resume opens a new tab', () => {
    expect(run('projects', ctx).navigate).toBe('/projects/');
    expect(run('blog', ctx).navigate).toBe('/blog/');
    expect(run('search', ctx).search).toBe(true);
    expect(run('resume', ctx).openTab).toBe('/resume.pdf');
    expect(run('resume', ctx).navigate).toBeUndefined();
  });
  it('open finds a project by slug, alias, title or unique prefix', () => {
    expect(run('open craft', ctx).navigate).toBe('/projects/craft/');
    expect(run('open warehouse', ctx).navigate).toBe('/projects/warehouse-intrusion-detection/');
    expect(run('open ouro', ctx).navigate).toBe('/projects/ouroboros/');
    expect(values('open ouro')[1]).toBe('opening ouroboros …');
  });
  it('open refuses unknown or missing names without navigating', () => {
    expect(run('open nothing', ctx).navigate).toBeUndefined();
    expect(values('open nothing')[1]).toBe('no project called nothing. try ls');
    expect(values('open')[1]).toMatch(/usage/);
  });
  it('unknown commands suggest help; empty input only echoes', () => {
    expect(run('sudo rm', ctx).lines[1]).toEqual({ v: 'command not found: sudo rm. try help', tone: 'dim' });
    expect(run('   ', ctx).lines).toHaveLength(1);
  });
  it('clear clears; input is capped', () => {
    expect(run('clear', ctx)).toEqual({ lines: [], clear: true });
    expect(run('x'.repeat(500), ctx).lines[0].v).toHaveLength(80);
  });
  it('every opening command has an answer', () => {
    for (const c of OPENING) expect(values(c)[1]).not.toMatch(/not found/);
  });
  it('Tab completes commands, their arguments and project names when there is one match', () => {
    expect(complete('wh', ctx)).toBe('whoami');
    expect(complete('o', ctx)).toBe('open ');
    expect(complete('c', ctx)).toBe('c'); // cat, clear, contact
    expect(complete('cat ', ctx)).toBe('cat contact');
    expect(complete('ls p', ctx)).toBe('ls projects/');
    expect(complete('res', ctx)).toBe('resume');
    expect(complete('open cr', ctx)).toBe('open craft');
    expect(complete('open ware', ctx)).toBe('open warehouse');
    expect(complete('open zzz', ctx)).toBe('open zzz');
  });
});
