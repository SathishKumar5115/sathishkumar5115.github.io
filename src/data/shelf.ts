// Shelf (Tech Spec v8, 6.9): three groups, one card per tool.
// Shelf (PRD v7, R6): three groups, one card per tool. 
export const shelfGroups = [
  { name: 'Build', note: 'What I write and ship with.' },
  { name: 'Think', note: 'Where plans and notes live.' },
  { name: 'Run', note: 'The machine underneath.' },
] as const;
export type ShelfGroup = (typeof shelfGroups)[number]['name'];

export const shelfTools: { group: ShelfGroup; kind: string; name: string; line: string }[] = [
  { group: 'Build', kind: 'Agent', name: 'Claude Code', line: 'A coding agent that works in the terminal.' },
  { group: 'Build', kind: 'Framework', name: 'Astro', line: 'A static-first web framework.' },
  { group: 'Build', kind: 'Review', name: 'px0', line: 'A fast, local, read-only IDE for reviewing AI-written code.' },
  { group: 'Think', kind: 'Notes', name: 'Obsidian', line: 'Notes in plain Markdown files I own.' },
  { group: 'Think', kind: 'Tasks', name: 'TickTick', line: 'Tasks and habits, kept outside my notes.' },
  { group: 'Run', kind: 'OS', name: 'Fedora', line: 'The Linux distribution I develop on.' },
  { group: 'Run', kind: 'Sync', name: 'Syncthing', line: 'Peer-to-peer file sync with no cloud in the middle.' },
];
