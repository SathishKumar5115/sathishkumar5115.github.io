// The Blog stream (Tech Spec v8, 6.8): pure, so it is unit-tested without Astro.
/** One row of the Blog stream (Tech Spec v8, 6.8): a post, or a dated note. */
export interface StreamItem {
  kind: 'post' | 'note';
  key: string; // 'YYYY-MM' sort key; a year-only note sorts as 'YYYY-00', after that year's months
  year: string;
  month: string; // 'Dec', or '' for a year-only note
  title: string;
  href?: string; // posts only: notes have no pages
  tag?: { label: string; href: string };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

interface PostLike { id: string; data: { title: string; date: Date; tags: string[] } }
interface NoteLike { date: string; text: string; project?: string }

/** Merges posts and notes into one list, newest first; posts come before notes from the same month. */
export function stream(posts: PostLike[], notes: NoteLike[], projectTitle: (slug: string) => string, tagHref: (tag: string) => string): StreamItem[] {
  const items: StreamItem[] = [
    ...posts.map((p): StreamItem => {
      const y = p.data.date.getUTCFullYear();
      const m = p.data.date.getUTCMonth();
      const tag = p.data.tags[0];
      return {
        kind: 'post', key: `${y}-${String(m + 1).padStart(2, '0')}`, year: String(y), month: MONTHS[m], title: p.data.title, href: `/blog/${p.id}/`,
        tag: tag ? { label: tag, href: tagHref(tag) } : undefined,
      };
    }),
    ...notes.map((n): StreamItem => {
      const [y, m] = n.date.split('-');
      return {
        kind: 'note', key: `${y}-${m ?? '00'}`, year: y, month: m ? MONTHS[Number(m) - 1] : '', title: n.text,
        tag: n.project ? { label: projectTitle(n.project), href: `/projects/${n.project}/` } : undefined,
      };
    }),
  ];
  const rank = (i: StreamItem) => (i.kind === 'post' ? 0 : 1);
  return items
    .map((item, i) => ({ item, i }))
    .sort((a, b) => b.item.key.localeCompare(a.item.key) || rank(a.item) - rank(b.item) || a.i - b.i)
    .map(({ item }) => item);
}

/** Groups a stream by year, newest first, keeping order. */
export function streamYears(items: StreamItem[]): { year: string; items: StreamItem[] }[] {
  const out: { year: string; items: StreamItem[] }[] = [];
  for (const it of items) {
    const last = out.at(-1);
    if (last?.year === it.year) last.items.push(it);
    else out.push({ year: it.year, items: [it] });
  }
  return out;
}
