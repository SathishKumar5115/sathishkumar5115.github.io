import { getCollection, type CollectionEntry } from 'astro:content';
import { sortProjects, assertProjects } from './project-order';
import { AREAS, type Area } from '../content.config';

export type Project = CollectionEntry<'projects'>;

export async function allProjects(): Promise<Project[]> {
  const projects = sortProjects(await getCollection('projects'));
  assertProjects(projects);
  return projects;
}

export const AREA_LABEL: Record<Area, string> = {
  research: 'Research', security: 'Security', agents: 'Agents', data: 'Data', iot: 'IoT', tools: 'Tools',
};
export const AREA_TOKEN: Record<Area, string> = {
  research: '--res', security: '--sec', agents: '--agt', data: '--dat', iot: '--iot', tools: '--tol',
};
export { AREAS };
