import { getCollection } from 'astro:content';
import { sections } from '../config/sections';

/** Drafts are visible in `npm run dev`, and in the build that the browser tests use to check the "writing" section. */
const showDrafts = import.meta.env.DEV || process.env.SHOW_DRAFTS === 'true';

/** Newest first. */
export async function getPosts() {
  const posts = await getCollection('writing', ({ data }) => showDrafts || !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getSkills() {
  return (await getCollection('skills')).sort((a, b) => a.data.order - b.data.order);
}

/** "writing" stays hidden until the first post is published. */
export async function getSections() {
  const hasPosts = (await getPosts()).length > 0;
  return sections.filter(({ id }) => id !== 'writing' || hasPosts);
}
