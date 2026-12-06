import { getCollection, type CollectionEntry } from 'astro:content';
import { publishedPosts, SHOW_DRAFTS } from './posts';

export type Post = CollectionEntry<'posts'>;
/** Every post the Blog shows in this build. */
export const blogPosts = async (): Promise<Post[]> => publishedPosts(await getCollection('posts'), new Date(), SHOW_DRAFTS);

