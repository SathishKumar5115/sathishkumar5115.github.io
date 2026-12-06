/** Minutes to read at 220 words a minute, at least 1. Code and Markdown syntax count as words; close enough. */
export function readingTime(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}
