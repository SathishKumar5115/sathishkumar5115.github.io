// The Home "Now" line and the terminal's `now` command (PRD v7, R1 and R7). Update by hand.
export const current = {
  building: { project: 'groundwork', name: 'Groundwork', what: 'a paper explainer that checks every claim against the paper' },
  learning: 'agent loops, MCP, evals',
  updated: '2026-12-03',
};

// v6 Now page data; removed with the /now/ page in S6.
export const now = {
  updated: '1 November 2026',
  items: [
    { kicker: 'Building', text: 'Retro, a weekly review. I am running it by hand for a few weeks before writing any code.', short: 'Retro, a weekly review, run by hand first' },
    { kicker: 'Designing', text: 'This site, one canvas at a time, before any code.', short: 'This site, one canvas at a time' },
    { kicker: 'Learning', text: 'Agent loops, MCP, evals, and computer science fundamentals.', short: 'Agent loops, MCP, evals, and CS fundamentals' },
  ],
  earlier: [
    { date: '29 Oct 2026', text: 'Building Retro, and looking for a small tool I would use every day.' },
    { date: '11 Oct 2026', text: 'Launched the first version of this site, then started over with a design-first plan.' },
  ],
};
