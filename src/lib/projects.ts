import { getCollection, type CollectionEntry } from 'astro:content';
import { sortProjects, assertProjects } from './project-order';
import { GROUPS, type Group } from '../content.config';

export type Project = CollectionEntry<'projects'>;

export async function allProjects(): Promise<Project[]> {
  const projects = sortProjects(await getCollection('projects'));
  assertProjects(projects);
  return projects;
}

export const GROUP_LABEL: Record<Group, string> = {
  agents: 'Agents and LLMs', research: 'Research', ml: 'ML and security', apps: 'Apps and IoT',
};
export const GROUP_BAND: Record<Group, string> = {
  agents: '--band-agents', research: '--band-research', ml: '--band-ml', apps: '--band-apps',
};
export { GROUPS };
