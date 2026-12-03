// RSS (PRD v7, R5). A dynamic route so /rss.xml is only built once a post exists (Tech Spec v7, 5).
import type { APIContext } from 'astro';
import { site } from '../config';
import { blogPosts } from '../lib/blog';

export async function getStaticPaths() {
  return (await blogPosts()).length ? [{ params: { feed: 'rss' } }] : [];
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function GET(ctx: APIContext) {
  const origin = ctx.site!.toString().replace(/\/$/, '');
  const items = (await blogPosts()).map((p) => {
    const url = `${origin}/blog/${p.id}/`;
    return `<item><title>${esc(p.data.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${p.data.date.toUTCString()}</pubDate><description>${esc(p.data.summary)}</description>${p.data.tags.map((t) => `<category>${esc(t)}</category>`).join('')}</item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${esc(site.name)}: Blog</title><link>${origin}/blog/</link><atom:link href="${origin}/rss.xml" rel="self" type="application/rss+xml"/><description>Notes on what I built, what broke, and what I would change.</description><language>en</language>${items.join('')}</channel></rss>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
