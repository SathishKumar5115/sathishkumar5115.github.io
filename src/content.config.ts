import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const AREAS = ['research', 'security', 'agents', 'data', 'iot', 'tools'] as const;
export type Area = (typeof AREAS)[number];

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    area: z.enum(AREAS),
    rank: z.number().int().positive(), // order on /projects/ and for previous/next
    summary: z.string().max(140),
    status: z.string(), // shown in the project facts, e.g. "Completed", "In progress"
    badge: z.string(), // short note at the top right of the card, e.g. "NCSET paper", "Team of 3"
    year: z.string(),
    started: z.string(),
    kind: z.string(),
    team: z.number().int().min(2).optional(),
    stack: z.array(z.string()).min(1),
    links: z.object({ repo: z.url().optional(), demo: z.url().optional(), paper: z.url().optional() }).default({}),
    featured: z.number().int().min(1).max(3).optional(), // position on Home
    fact: z.object({ value: z.string(), label: z.string() }).optional(), // the big number on the Home row
    home: z.object({ kicker: z.string(), text: z.string() }).optional(), // Home row copy; required when featured
    preview: z.string(), // file name in src/components/previews/
    previewAlt: z.string().min(1),
    cover: z.object({ src: z.string(), alt: z.string().min(1) }).optional(),
    // Project page extras (Tech Spec v7, 6.4)
    kicker: z.string().optional(), // line above the title; defaults to "Area · kind"
    lede: z.string().optional(), // longer intro under the title; defaults to summary
    citation: z.object({ title: z.string(), authors: z.string(), venue: z.string() }).optional(),
    facts: z.array(z.object({ k: z.string(), v: z.string() })).optional(), // replaces the default At a glance rows
    figure: z.string().optional(), // file name in src/components/figures/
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
