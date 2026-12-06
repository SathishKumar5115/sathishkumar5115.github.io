import { describe, expect, it } from 'vitest';
import { complete, run, HELP, OPENING, type Ctx } from '../../src/lib/terminal';

const ctx: Ctx = {
  whoami: 'Sathishkumar R. Student.',
  projects: ['craft', 'yant', 'groundwork', 'retro', 'gha-bfp', 'foodindex', 'ouroboros', 'warehouse-intrusion-detection'].map((slug) => ({ slug, title: slug })),
  aliases: { warehouse: 'warehouse-intrusion-detection' },
  now: { building: 'YANT, web novel translation', learning: 'agent loops, MCP, evals' },
  resume: '/resume.pdf',
  links: { email: 'mailto:a@b.c', github: 'https://github.com/x', linkedin: 'https://linkedin.com/in/x' },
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
  it('help lists every command in dim lines, open included', () => {
    expect(run('help', ctx).lines.slice(1)).toEqual(HELP.map((v) => ({ v, tone: 'dim' })));
  });
  it('ls shows four projects, two more and a count, with short names', () => {
    const r = run('ls projects/', ctx);
    expect(r.lines.slice(1)).toEqual([
      { v: 'craft/  yant/  groundwork/  retro/', tone: 'list' },
      { v: 'gha-bfp/  foodindex/  +2 more. ls -a', tone: 'list' },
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
    expect(values('open nothing')[1]).toBe('no page or project called nothing. try ls');
    expect(values('open')[1]).toMatch(/usage/);
  });
  it('unknown commands suggest help; empty input only echoes', () => {
    expect(run('sudo rm', ctx).lines[1]).toEqual({ v: 'command not found: sudo. try help', tone: 'dim' });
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
    expect(complete('c', ctx)).toBe('c'); // cat, cd, clear, contact
    expect(complete('cat con', ctx)).toBe('cat contact');
    expect(complete('cd bl', ctx)).toBe('cd blog');
    expect(complete('ls p', ctx)).toBe('ls projects/');
    expect(complete('res', ctx)).toBe('resume');
    expect(complete('open cr', ctx)).toBe('open craft');
    expect(complete('open ware', ctx)).toBe('open warehouse');
    expect(complete('open zzz', ctx)).toBe('open zzz');
  });
  it('help mentions open', () => {
    expect(HELP.join(' ')).toMatch(/open <name>/);
  });
  it('ls -a, ls -la and ll list every project', () => {
    const all = run('ls -a', ctx).lines.slice(1).map((l) => l.v).join('  ');
    for (const p of ['craft/', 'ouroboros/', 'warehouse/']) expect(all).toContain(p);
    expect(values('ls -la')).toEqual(['ls -la', ...values('ls -a').slice(1)]);
    expect(values('ll').slice(1)).toEqual(values('ls -a').slice(1));
    expect(values('ls -l').slice(1)).toEqual(values('ls').slice(1));
  });
  it('cd, open and a bare name go to projects and pages', () => {
    for (const c of ['cd craft', 'cd projects/craft', 'cd craft/', 'open craft', 'craft', 'CRAFT']) expect(run(c, ctx).navigate, c).toBe('/projects/craft/');
    expect(run('cd projects', ctx).navigate).toBe('/projects/');
    expect(run('cd blog', ctx).navigate).toBe('/blog/');
    expect(run('about', ctx).navigate).toBe('/about/');
    expect(run('open shelf', ctx).navigate).toBe('/shelf/');
    expect(run('cd ..', ctx).navigate).toBeUndefined();
    expect(values('cd')[1]).toBe('already home.');
  });
  it('open takes the resume and the contact links', () => {
    expect(run('open resume', ctx).openTab).toBe('/resume.pdf');
    expect(run('cat resume', ctx).openTab).toBe('/resume.pdf');
    expect(run('open github', ctx).openTab).toBe('https://github.com/x');
    expect(run('linkedin', ctx).openTab).toBe('https://linkedin.com/in/x');
    expect(run('email', ctx).navigate).toBe('mailto:a@b.c');
  });
  it('cat and ls on a project print its summary', () => {
    const withSummary: Ctx = { ...ctx, projects: [{ slug: 'craft', title: 'craft', summary: 'A defence.' }] };
    expect(run('cat craft', withSummary).lines.slice(1)).toEqual([{ v: 'A defence.', tone: 'out' }, { v: 'open craft to read more', tone: 'dim' }]);
    expect(run('ls craft', withSummary).lines[1].v).toBe('A defence.');
    expect(values('cat nothing')[1]).toMatch(/no such file/);
    expect(values('cat')[1]).toMatch(/usage/);
  });
  it('pwd, echo, history and exit answer', () => {
    expect(values('pwd')[1]).toBe('/home/sathish');
    expect(values('echo Hello there')[1]).toBe('Hello there');
    expect(run('history', ctx, ['ls', 'help']).lines.slice(1).map((l) => l.v)).toEqual(['  1  ls', '  2  help']);
    expect(values('exit')[1]).toMatch(/stays open/);
  });
  it('flags and extra words do not break known commands', () => {
    expect(values('whoami -v')[1]).toBe('Sathishkumar R. Student.');
    expect(values('help me').slice(1)).toEqual(HELP);
    expect(run('projects -a', ctx).navigate).toBe('/projects/');
  });
  it('near-misses get a suggestion', () => {
    expect(values('projets')[1]).toBe('command not found: projets. did you mean projects?');
    expect(values('whomai')[1]).toBe('command not found: whomai. did you mean whoami?');
    expect(values('open crafy')[1]).toBe('no page or project called crafy. did you mean craft?');
    expect(values('xyzzy')[1]).toBe('command not found: xyzzy. try help');
  });
});
