// Dated notes for the Blog stream and Home's "From the blog" (Tech Spec v8, 5). Newest first.
// date is 'YYYY-MM', or 'YYYY' when only the year is known. The owner checks every date before launch.
// Names the employer, so it is on the guardrail's allowed list (decision 0001).
export interface Note { date: string; text: string; project?: string }

export const notes: Note[] = [
  { date: '2026-12', text: 'Paused Groundwork after v0.', project: 'groundwork' },
  { date: '2026-11', text: 'Started YANT.', project: 'yant' },
  { date: '2026-11', text: 'Started Groundwork.', project: 'groundwork' },
  { date: '2026-10', text: 'Started Retro, a weekly review agent.', project: 'retro' },
  { date: '2026-07', text: 'Joined Intel.' },
  { date: '2026-03', text: 'Started GHA-BFP+.', project: 'gha-bfp' },
  { date: '2026-01', text: 'Started FoodIndex.', project: 'foodindex' },
  { date: '2026', text: 'CRAFT published.', project: 'craft' },
  { date: '2025-12', text: 'Started Sentinels.', project: 'sentinels' },
  { date: '2025-10', text: 'Started Ouroboros.', project: 'ouroboros' },
  { date: '2025-09', text: 'Started CRAFT, my M.Tech research.', project: 'craft' },
  { date: '2025', text: 'Began my M.Tech at VIT Chennai.' },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** '2026-12' → 'Dec 2026'; '2026' stays '2026'. */
export function noteDate(date: string): string {
  const [y, m] = date.split('-');
  return m ? `${MONTHS[Number(m) - 1]} ${y}` : y;
}
