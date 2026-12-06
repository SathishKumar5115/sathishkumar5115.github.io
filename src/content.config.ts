import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Filter group and card band colour (Tech Spec v8, 5).
export const GROUPS = ['agents', 'research', 'ml', 'apps'] as const;
export type Group = (typeof GROUPS)[number];

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    group: z.enum(GROUPS),
    rank: z.number().int().positive(), // order on /projects/ and for previous/next
    summary: z.string().max(140),
    status: z.string(), // shown in the project facts, e.g. "Completed", "In progress"
    badge: z.string(), // short status after the year on the card, e.g. "NCSET paper", "shipped"
    year: z.string(),
    started: z.string(),
    kind: z.string(),
    kindLabel: z.string(), // the [ M.TECH RESEARCH ] label on the card band
    team: z.number().int().min(2).optional(),
    stack: z.array(z.string()).min(1),
    links: z.object({ repo: z.url().optional(), demo: z.url().optional(), paper: z.url().optional() }).default({}),
    featured: z.number().int().min(1).max(3).optional(), // position on Home; home and fact go with the v7 Home in S5
    fact: z.object({ value: z.string(), label: z.string() }).optional(), // the big number on the Home row
    home: z.object({ kicker: z.string(), text: z.string() }).optional(), // Home row copy; required when featured
    // Project page extras (Tech Spec v7, 6.4)
    kicker: z.string().optional(), // line above the title; defaults to "Area · kind"
    lede: z.string().optional(), // longer intro under the title; defaults to summary
    citation: z.object({ title: z.string(), authors: z.string(), venue: z.string() }).optional(),
    facts: z.array(z.object({ k: z.string(), v: z.string() })).optional(), // replaces the default At a glance rows
  }),
});

const posts = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string(),
    draft: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
    related: reference('projects').optional(),
  }),
});

export const collections = { projects, posts };
