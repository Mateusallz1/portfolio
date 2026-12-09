import rss from '@astrojs/rss';
import { profile } from '../../data/profile';
import { getPublishedArticles, stripLocaleSlug } from '../../lib/content';
import type { APIContext } from 'astro';

export async function GET(context: APIContext) {
  const ptArticles = await getPublishedArticles('pt');

  return rss({
    title: `${profile.name} · Artigos Técnicos (PT)`,
    description: profile.bio.pt,
    site: context.site?.toString() || 'https://gonzatools.com.br',
    items: ptArticles.map((article) => {
      const slug = stripLocaleSlug(article.id);
      return {
        title: article.data.title,
        pubDate: article.data.pubDate,
        description: article.data.description,
        link: `/pt/blog/${slug}`,
        categories: article.data.tags,
      };
    }),
    customData: `<language>pt-BR</language>`,
  });
}
