import rss from '@astrojs/rss';
import { profile } from '../data/profile';
import { getPublishedArticles, stripLocaleSlug } from '../lib/content';
import type { APIContext } from 'astro';

export async function GET(context: APIContext) {
  const sortedArticles = await getPublishedArticles();

  return rss({
    title: `${profile.name} · Blog & Artigos`,
    description: profile.bio.pt,
    site: context.site?.toString() || 'https://gonzatools.com.br',
    items: sortedArticles.map((article) => {
      const slug = stripLocaleSlug(article.id);
      return {
        title: article.data.title,
        pubDate: article.data.pubDate,
        description: article.data.description,
        link: `/${article.data.lang}/blog/${slug}`,
        categories: article.data.tags,
      };
    }),
    customData: `<language>pt-BR</language>`,
  });
}
