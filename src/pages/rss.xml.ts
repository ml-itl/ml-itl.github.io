import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { site } from '../config/site';
import { getPosts } from '../lib/content';

export async function GET(context: APIContext) {
  return rss({
    title: site.handle,
    description: site.description,
    site: context.site!,
    items: (await getPosts()).map(({ id, data }) => ({
      title: data.title,
      description: data.summary,
      pubDate: data.date,
      link: `/writing/${id}/`,
    })),
  });
}
