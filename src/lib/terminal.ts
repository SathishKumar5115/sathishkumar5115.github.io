/**
 * The Home terminal (PRD v7, R9; Tech Spec v7, 6.2). Pure: no DOM, so every command is unit-tested.
 * Answers come from the site's own data, passed in as `ctx` at build time.
 */
export type Tone = 'cmd' | 'ok' | 'err';
export interface Line { k?: string; v: string; tone?: Tone }
export interface Ctx {
  intro: { k: string; v: string }[];
  projects: { slug: string; title: string }[];
  aliases: Record<string, string>;
  now: { k: string; v: string }[];
  contact: { k: string; v: string }[];
}
export interface Result { lines: Line[]; clear?: boolean; navigate?: string }

export const MAX_INPUT = 80;
export const MAX_LINES = 200;
export const COMMANDS: [string, string][] = [
  ['whoami', 'who I am'],
  ['ls', 'list projects'],
  ['open <name>', 'open a project'],
  ['now', 'what I am doing now'],
  ['contact', 'how to reach me'],
  ['clear', 'clear the screen'],
];
const NAMES = ['help', 'whoami', 'ls', 'open', 'now', 'contact', 'clear'];

export function whoami(ctx: Ctx): Line[] {
  return [{ k: '$', v: 'whoami', tone: 'cmd' }, ...ctx.intro];
}

function findProject(q: string, ctx: Ctx): string | undefined {
  if (!q) return undefined;
  const slugs = ctx.projects.map((p) => p.slug);
  if (slugs.includes(q)) return q;
  if (ctx.aliases[q]) return ctx.aliases[q];
  const byTitle = ctx.projects.find((p) => p.title.toLowerCase() === q);
  if (byTitle) return byTitle.slug;
  const pre = [...slugs, ...Object.keys(ctx.aliases)].filter((s) => s.startsWith(q));
  const hits = [...new Set(pre.map((s) => ctx.aliases[s] ?? s))];
  return hits.length === 1 ? hits[0] : undefined;
}

export function run(raw: string, ctx: Ctx): Result {
  const typed = raw.trim().slice(0, MAX_INPUT);
  const cmd = typed.toLowerCase().replace(/\s+/g, ' ');
  const echo: Line = { k: '$', v: typed, tone: 'cmd' };
  if (!cmd) return { lines: [echo] };
  if (cmd === 'clear') return { lines: [], clear: true };
  if (cmd === 'whoami') return { lines: whoami(ctx) };
  if (cmd === 'help') return { lines: [echo, ...COMMANDS.map(([k, v]) => ({ k, v }))] };
  if (cmd === 'ls' || cmd === 'ls projects') {
    const short = (slug: string) => Object.keys(ctx.aliases).find((a) => ctx.aliases[a] === slug) ?? slug;
    return { lines: [echo, { v: ctx.projects.map((p) => short(p.slug)).join('  ') }] };
  }
  if (cmd === 'now') return { lines: [echo, ...ctx.now] };
  if (cmd === 'contact') return { lines: [echo, ...ctx.contact] };
  if (cmd === 'open') return { lines: [echo, { v: 'usage: open <name>. Try ls.', tone: 'err' }] };
  if (cmd.startsWith('open ')) {
    const q = cmd.slice(5).trim();
    const slug = findProject(q, ctx);
    if (!slug) return { lines: [echo, { v: `no project called ${q}. Try ls.`, tone: 'err' }] };
    return { lines: [echo, { v: `opening /projects/${slug}/ …`, tone: 'ok' }], navigate: `/projects/${slug}/` };
  }
  return { lines: [echo, { v: `command not found: ${cmd}. Type help.`, tone: 'err' }] };
}

/** Tab completion: completes a command, or a project after `open `. Returns the input unchanged when there is no single match. */
export function complete(raw: string, ctx: Ctx): string {
  const lead = raw.replace(/^\s+/, '').toLowerCase();
  const open = lead.match(/^open\s+(\S*)$/);
  if (open) {
    const names = [...ctx.projects.map((p) => p.slug), ...Object.keys(ctx.aliases)];
    const hits = names.filter((n) => n.startsWith(open[1]));
    const targets = new Set(hits.map((n) => ctx.aliases[n] ?? n));
    if (targets.size !== 1) return raw;
    return `open ${hits.sort((a, b) => a.length - b.length)[0]}`;
  }
  if (/\s/.test(lead)) return raw;
  const hits = NAMES.filter((n) => n.startsWith(lead));
  return hits.length === 1 ? (hits[0] === 'open' ? 'open ' : hits[0]) : raw;
}

/** Keeps the log bounded. */
export function append(log: Line[], r: Result): Line[] {
  return r.clear ? [] : [...log, ...r.lines].slice(-MAX_LINES);
}
