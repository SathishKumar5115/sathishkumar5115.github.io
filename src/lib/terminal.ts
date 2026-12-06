/**
 * The Home terminal (Tech Spec v8, 6.5). Pure: no DOM, so every command is unit-tested.
 * Answers come from the site's own data, passed in as `ctx` at build time.
 * It is forgiving: shell habits (cd, cat, ls -la, a bare name) work, flags are ignored, and near-misses get a suggestion.
 */
export type Tone = 'cmd' | 'out' | 'dim' | 'list';
/** One output line. `contact: true` is drawn from the server-rendered contact links instead of `v`. */
export interface Line { v: string; tone: Tone; contact?: boolean }
export interface Ctx {
  whoami: string;
  projects: { slug: string; title: string; summary?: string }[];
  aliases: Record<string, string>;
  now: { building: string; learning: string };
  resume: string;
  links?: { email: string; github: string; linkedin: string };
}
export interface Result {
  lines: Line[];
  clear?: boolean;
  navigate?: string; // same tab
  openTab?: string; // new tab (the resume PDF, GitHub, LinkedIn)
  search?: boolean; // open the search dialog
}

export const MAX_INPUT = 80;
export const MAX_LINES = 200;
export const HELP = [
  'whoami  now  ls  ls -a  cat contact  history',
  'open <name>  cd <name>  cat <project>',
  'projects  blog  about  shelf  search  resume  clear',
];
/** The commands the terminal shows on load (server-rendered, so they show without JavaScript). */
export const OPENING = ['whoami', 'now', 'ls projects/', 'cat contact'];

/** Pages of the site, by the names people type. */
const PAGES: Record<string, string> = { home: '/', projects: '/projects/', blog: '/blog/', about: '/about/', shelf: '/shelf/' };
const PAGE_WORDS: Record<string, string> = { '~': 'home', '/': 'home', '..': 'home', posts: 'blog', notes: 'blog' };
const LINKS = ['github', 'linkedin', 'email'] as const;
const VERBS = ['help', 'whoami', 'now', 'ls', 'open', 'cd', 'cat', 'contact', 'history', 'pwd', 'echo', 'search', 'resume', 'clear', 'exit', ...Object.keys(PAGES), ...LINKS];

const out = (v: string): Line => ({ v, tone: 'out' });
const dim = (v: string): Line => ({ v, tone: 'dim' });

function short(slug: string, ctx: Ctx): string {
  return Object.keys(ctx.aliases).find((a) => ctx.aliases[a] === slug) ?? slug;
}

/** First four projects, then two more and a count, as on the canvas. `all` lists every one, four to a line. */
function ls(ctx: Ctx, all = false): Line[] {
  const names = ctx.projects.map((p) => `${short(p.slug, ctx)}/`);
  const lines: string[] = [];
  if (all) {
    for (let i = 0; i < names.length; i += 4) lines.push(names.slice(i, i + 4).join('  '));
  } else {
    lines.push(names.slice(0, 4).join('  '));
    if (names.length > 4) {
      const more = names.length - 6;
      lines.push([...names.slice(4, 6), ...(more > 0 ? [`+${more} more. ls -a`] : [])].join('  '));
    }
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

/** Edit distance, for "did you mean". Inputs are short, so the plain table is fine. */
function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

/** The closest command or project name, if it is one typo away (two for longer words). */
function suggest(word: string, ctx: Ctx): string | undefined {
  const names = [...VERBS, ...ctx.projects.map((p) => p.slug), ...Object.keys(ctx.aliases)];
  const limit = word.length > 5 ? 2 : 1;
  let best: string | undefined;
  let bestD = limit + 1;
  for (const n of names) {
    const dd = distance(word, n);
    if (dd < bestD) { best = n; bestD = dd; }
  }
  return bestD <= limit ? best : undefined;
}

/** Where a name points: a page, a link, the resume or a project. */
type Target = { page: string } | { link: (typeof LINKS)[number] } | { resume: true } | { project: string };
function target(q: string, ctx: Ctx): Target | undefined {
  const word = PAGE_WORDS[q] ?? q;
  if (PAGES[word]) return { page: word };
  if ((LINKS as readonly string[]).includes(word)) return { link: word as (typeof LINKS)[number] };
  if (word === 'resume' || word === 'cv' || word === 'resume.pdf') return { resume: true };
  const slug = findProject(word, ctx);
  return slug ? { project: slug } : undefined;
}

export function run(raw: string, ctx: Ctx, history: string[] = []): Result {
  const typed = raw.trim().slice(0, MAX_INPUT);
  const cmd = typed.toLowerCase().replace(/\s+/g, ' ');
  const echo: Line = { v: typed, tone: 'cmd' };
  const say = (...lines: Line[]): Result => ({ lines: [echo, ...lines] });
  if (!cmd) return { lines: [echo] };

  const words = cmd.split(' ');
  const verb = words[0];
  const flags = words.slice(1).filter((w) => w.startsWith('-')).join('');
  const arg = words.slice(1).filter((w) => !w.startsWith('-')).join(' ').replace(/\/+$/, '').replace(/^(\.\/|~\/)/, '');

  const go = (t: Target): Result => {
    if ('page' in t) return { ...say(out(t.page === 'home' ? 'already home.' : `opening ${t.page} …`)), ...(t.page === 'home' ? {} : { navigate: PAGES[t.page] }) };
    if ('resume' in t) return { ...say(out('opening resume.pdf …')), openTab: ctx.resume };
    if ('link' in t) {
      const href = ctx.links?.[t.link];
      if (!href) return say({ v: 'email · github · linkedin', tone: 'out', contact: true });
      return t.link === 'email' ? { ...say(out('opening your mail app …')), navigate: href } : { ...say(out(`opening ${t.link} …`)), openTab: href };
    }
    return { ...say(out(`opening ${t.project} …`)), navigate: `/projects/${t.project}/` };
  };
  const describe = (slug: string): Result => {
    const p = ctx.projects.find((x) => x.slug === slug)!;
    return say(out(p.summary ?? p.title), dim(`open ${short(slug, ctx)} to read more`));
  };

  switch (verb) {
    case 'clear': case 'cls': return { lines: [], clear: true };
    case 'help': case 'man': case '?': case 'commands': return say(...HELP.map(dim));
    case 'whoami': return say(out(ctx.whoami));
    case 'now': return say(out(`building  ${ctx.now.building}`), out(`learning  ${ctx.now.learning}`));
    case 'pwd': return say(out('/home/sathish'));
    case 'echo': return say(out(words.length > 1 ? typed.slice(typed.indexOf(' ') + 1).trim() : ''));
    case 'history': return say(...(history.length ? history.slice(-20).map((h, i) => dim(`${String(i + 1).padStart(3)}  ${h}`)) : [dim('no history yet')]));
    case 'exit': case 'logout': case 'quit': return say(dim('this terminal stays open. try help'));
    case 'contact': return say({ v: 'email · github · linkedin', tone: 'out', contact: true });
    case 'search': return { ...say(out('opening search … (or press /)')), search: true };
    case 'ls': case 'll': case 'dir': {
      const all = /a/.test(flags) || verb === 'll';
      if (!arg || arg === 'projects' || arg === '.') return say(...ls(ctx, all));
      const slug = findProject(arg.replace(/^projects\//, ''), ctx);
      return slug ? describe(slug) : say(dim(`ls: no such project: ${arg}. try ls`));
    }
    case 'cat': case 'less': case 'more': {
      if (!arg) return say(dim('usage: cat <project> or cat contact'));
      if (arg === 'contact') return say({ v: 'email · github · linkedin', tone: 'out', contact: true });
      const t = target(arg.replace(/^projects\//, ''), ctx);
      if (t && 'project' in t) return describe(t.project);
      if (t && 'resume' in t) return go(t);
      return say(dim(`cat: no such file: ${arg}. try ls`));
    }
    case 'open': case 'cd': case 'go': case 'start': case 'xdg-open': {
      if (!arg) return verb === 'cd' ? go({ page: 'home' }) : say(dim('usage: open <name>. try ls'));
      const t = target(arg.replace(/^projects\//, ''), ctx);
      if (t) return go(t);
      const hint = suggest(arg, ctx);
      return say(dim(`no page or project called ${arg}.${hint ? ` did you mean ${hint}?` : ' try ls'}`));
    }
  }
  // A bare name: a page, a link, the resume or a project.
  const t = target(verb.replace(/\/+$/, ''), ctx);
  if (t && (!arg || 'page' in t)) return go(t); // flags after a name are ignored, as in "projects -a"
  const hint = suggest(verb, ctx);
  return say(dim(`command not found: ${verb}.${hint ? ` did you mean ${hint}?` : ' try help'}`));
}

/** Names that can follow open, cd, cat or ls. */
function argNames(verb: string, ctx: Ctx): string[] {
  const projects = [...ctx.projects.map((p) => p.slug), ...Object.keys(ctx.aliases)];
  if (verb === 'ls') return ['projects/', '-a', ...projects];
  if (verb === 'cat') return ['contact', 'resume', ...projects];
  return [...Object.keys(PAGES), ...LINKS, 'resume', ...projects];
}

/** Tab completion: completes a command, or its argument. Returns the input unchanged when there is no single match. */
export function complete(raw: string, ctx: Ctx): string {
  const lead = raw.replace(/^\s+/, '').toLowerCase();
  const withArg = lead.match(/^(open|cd|cat|ls)\s+(\S*)$/);
  if (withArg) {
    const [, verb, part] = withArg;
    const names = argNames(verb, ctx);
    const hits = names.filter((n) => n.startsWith(part));
    const targets = new Set(hits.map((n) => ctx.aliases[n] ?? n));
    if (targets.size !== 1) return raw;
    return `${verb} ${hits.sort((a, b) => a.length - b.length)[0]}`;
  }
  if (/\s/.test(lead)) return raw;
  const hits = [...new Set(VERBS)].filter((n) => n.startsWith(lead));
  if (hits.length !== 1) return raw;
  return ['open', 'cd', 'cat'].includes(hits[0]) ? `${hits[0]} ` : hits[0];
}
