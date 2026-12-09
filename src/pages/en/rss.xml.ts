import rss from '@astrojs/rss';
import { profile } from '../../data/profile';
import { getPublishedArticles, stripLocaleSlug } from '../../lib/content';
import type { APIContext } from 'astro';

export async function GET(context: APIContext) {
  const enArticles = await getPublishedArticles('en');

  return rss({
    title: `${profile.name} · Engineering Deep Dives (EN)`,
    description: profile.bio.en,
    site: context.site?.toString() || 'https://gonzatools.com.br',
    items: enArticles.map((article) => {
      const slug = stripLocaleSlug(article.id);
      return {
        title: article.data.title,
        pubDate: article.data.pubDate,
        description: article.data.description,
        link: `/en/blog/${slug}`,
        categories: article.data.tags,
      };
    }),
    customData: `<language>en-US</language>`,
  });
}
