// Colour of the small square on each tool card; v7 tokens until S6 restyles the Shelf.
export const SHELF_AREAS = { research: '--res', security: '--sec', agents: '--agt', data: '--dat', iot: '--iot', tools: '--tol' } as const;
type Area = keyof typeof SHELF_AREAS;

// Shelf (PRD v7, R6): three groups, one card per tool. `area` only picks the small colour square.
export const shelfGroups = [
  { name: 'Build', note: 'What I write and ship with.' },
  { name: 'Think', note: 'Where plans and notes live.' },
  { name: 'Run', note: 'The machine underneath.' },
] as const;
export type ShelfGroup = (typeof shelfGroups)[number]['name'];

export const shelfTools: { group: ShelfGroup; area: Area; kind: string; name: string; line: string }[] = [
  { group: 'Build', area: 'agents', kind: 'Agent', name: 'Claude Code', line: 'A coding agent that works in the terminal.' },
  { group: 'Build', area: 'tools', kind: 'Framework', name: 'Astro', line: 'Static-first web framework. This site is built on it.' },
  { group: 'Build', area: 'research', kind: 'Review', name: 'px0', line: 'A fast, local, read-only IDE for reviewing AI-written code.' },
  { group: 'Think', area: 'data', kind: 'Notes', name: 'Obsidian', line: 'Notes in plain Markdown files I own.' },
  { group: 'Think', area: 'security', kind: 'Tasks', name: 'TickTick', line: 'Tasks and habits, kept outside my notes.' },
  { group: 'Run', area: 'iot', kind: 'OS', name: 'Fedora', line: 'The Linux distribution I develop on.' },
  { group: 'Run', area: 'tools', kind: 'Sync', name: 'Syncthing', line: 'Peer-to-peer file sync with no cloud in the middle.' },
];
