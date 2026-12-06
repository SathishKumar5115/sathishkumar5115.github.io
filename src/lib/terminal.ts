/**
 * The Home terminal (Tech Spec v8, 6.5). Pure: no DOM, so every command is unit-tested.
 * Answers come from the site's own data, passed in as `ctx` at build time.
 */
export type Tone = 'cmd' | 'out' | 'dim' | 'list';
/** One output line. `contact: true` is drawn from the server-rendered contact links instead of `v`. */
export interface Line { v: string; tone: Tone; contact?: boolean }
export interface Ctx {
  whoami: string;
  projects: { slug: string; title: string }[];
  aliases: Record<string, string>;
  now: { building: string; learning: string };
  resume: string;
}
export interface Result {
  lines: Line[];
  clear?: boolean;
  navigate?: string; // same tab
  openTab?: string; // new tab (the resume PDF)
  search?: boolean; // open the search dialog
}

export const MAX_INPUT = 80;
export const MAX_LINES = 200;
export const HELP = ['whoami  now  ls projects/  cat contact', 'projects  blog  search  resume  clear'];
const NAMES = ['help', 'whoami', 'now', 'ls', 'open', 'contact', 'cat', 'projects', 'blog', 'search', 'resume', 'clear'];
/** The commands the terminal shows on load (server-rendered, so they show without JavaScript). */
export const OPENING = ['whoami', 'now', 'ls projects/', 'cat contact'];

const out = (v: string): Line => ({ v, tone: 'out' });
const dim = (v: string): Line => ({ v, tone: 'dim' });

function short(slug: string, ctx: Ctx): string {
  return Object.keys(ctx.aliases).find((a) => ctx.aliases[a] === slug) ?? slug;
}

/** First four projects, then two more and a count, as on the canvas. */
function ls(ctx: Ctx): Line[] {
  const names = ctx.projects.map((p) => `${short(p.slug, ctx)}/`);
  const lines = [names.slice(0, 4).join('  ')];
  if (names.length > 4) {
    const rest = names.slice(4, 6);
    const more = names.length - 6;
    lines.push([...rest, ...(more > 0 ? [`+${more} more`] : [])].join('  '));
  }
  return lines.map((v) => ({ v, tone: 'list' }));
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
  const cmd = typed.toLowerCase().replace(/\s+/g, ' ').replace(/\/$/, '');
  const echo: Line = { v: typed, tone: 'cmd' };
  const say = (...lines: Line[]): Result => ({ lines: [echo, ...lines] });
  if (!cmd) return { lines: [echo] };
  switch (cmd) {
    case 'clear': return { lines: [], clear: true };
    case 'help': return say(...HELP.map(dim));
    case 'whoami': return say(out(ctx.whoami));
    case 'now': return say(out(`building  ${ctx.now.building}`), out(`learning  ${ctx.now.learning}`));
    case 'ls': case 'ls projects': return say(...ls(ctx));
    case 'contact': case 'cat contact': return say({ v: 'email · github · linkedin', tone: 'out', contact: true });
    case 'projects': return { ...say(out('opening projects …')), navigate: '/projects/' };
    case 'blog': return { ...say(out('opening the blog …')), navigate: '/blog/' };
    case 'search': return { ...say(out('opening search … (or press /)')), search: true };
    case 'resume': return { ...say(out('opening resume.pdf …')), openTab: ctx.resume };
    case 'open': return say(dim('usage: open <name>. try ls'));
  }
  if (cmd.startsWith('open ')) {
    const q = cmd.slice(5).trim();
    const slug = findProject(q, ctx);
    if (!slug) return say(dim(`no project called ${q}. try ls`));
    return { ...say(out(`opening ${slug} …`)), navigate: `/projects/${slug}/` };
  }
  return say(dim(`command not found: ${cmd}. try help`));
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
  if (lead === 'cat ' || lead === 'cat c') return 'cat contact';
  if (lead === 'ls ' || lead === 'ls p') return 'ls projects/';
  if (/\s/.test(lead)) return raw;
  const hits = NAMES.filter((n) => n.startsWith(lead));
  if (hits.length !== 1) return raw;
  return hits[0] === 'open' || hits[0] === 'cat' ? `${hits[0]} ` : hits[0];
}

