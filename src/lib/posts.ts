export interface PostData { draft: boolean; date: Date }

/**
 * The single gate for the Blog: drafts and future-dated posts are excluded; newest first.
 * `withDrafts` (dev server and the e2e build, SHOW_DRAFTS=1) keeps drafts so the sample post can be tested;
 * the production build never sets it.
 */
export function publishedPosts<T extends { data: PostData }>(posts: T[], now: Date = new Date(), withDrafts = false): T[] {
  return posts
    .filter((p) => (withDrafts || !p.data.draft) && p.data.date.getTime() <= now.getTime())
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export const SHOW_DRAFTS = import.meta.env?.DEV === true || process.env.SHOW_DRAFTS === '1';

/** Minutes to read at 220 words a minute, at least 1. Code and Markdown syntax count as words; close enough. */
export function readingTime(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

/** Newest year first; posts keep their order. */
export function byYear<T extends { data: { date: Date } }>(posts: T[]): { year: number; posts: T[] }[] {
  const out: { year: number; posts: T[] }[] = [];
  for (const p of posts) {
    const y = p.data.date.getUTCFullYear();
    const last = out.at(-1);
    if (last?.year === y) last.posts.push(p);
    else out.push({ year: y, posts: [p] });
  }
  return out;
}

export const tagSlug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const fmtDate = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
