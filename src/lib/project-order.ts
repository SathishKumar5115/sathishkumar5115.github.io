export const FEATURED_COUNT = 3;
// Private repositories: listed without a repository link (PRD v7, R16).
export const PRIVATE = ['groundwork', 'yant'];

interface Rankable { id: string; data: { rank: number; featured?: number; home?: unknown; links: { repo?: string } } }

export function sortProjects<T extends Rankable>(projects: T[]): T[] {
  return [...projects].sort((a, b) => a.data.rank - b.data.rank);
}

/** Fails the build on bad ordering data: ranks must be unique, Home positions 1 to 3 each used once, private repos unlinked. */
export function assertProjects(projects: Rankable[]): void {
  const ranks = projects.map((p) => p.data.rank);
  if (new Set(ranks).size !== ranks.length) throw new Error('Project ranks must be unique');
  const featured = projects.map((p) => p.data.featured).filter((f): f is number => f !== undefined).sort();
  if (featured.join() !== '1,2,3') throw new Error(`Exactly ${FEATURED_COUNT} projects need featured: 1, 2 and 3 (found ${featured.join(', ') || 'none'})`);
  for (const p of projects) {
    if (p.data.featured && !p.data.home) throw new Error(`${p.id} is on Home and needs a home: block`);
    if (PRIVATE.includes(p.id) && p.data.links.repo) throw new Error(`${p.id} is private and must not link its repository`);
  }
}

export function featuredProjects<T extends Rankable>(projects: T[]): T[] {
  return projects.filter((p) => p.data.featured).sort((a, b) => a.data.featured! - b.data.featured!);
}

export function neighbours<T>(list: T[], i: number): { prev?: T; next?: T } {
  return { prev: list[i - 1], next: list[i + 1] };
}
