import type { APIRoute } from 'astro';
import {
  getPublishedArticles,
  getPublishedMusic,
  getPublishedNotes,
  stripLocaleSlug,
} from '../lib/content';

export interface SearchIndexItem {
  type: string;
  title: string;
  description: string;
  url: string;
  tags: string[];
  lang: 'pt' | 'en';
}

export const GET: APIRoute = async () => {
  const [articles, notes, music] = await Promise.all([
    getPublishedArticles(),
    getPublishedNotes(),
    getPublishedMusic(),
  ]);

  const index: SearchIndexItem[] = [
    ...articles.map((article) => {
      const slug = stripLocaleSlug(article.id);
      return {
        type: article.data.lang === 'pt' ? 'Artigo' : 'Article',
        title: article.data.title,
        description: article.data.description,
        url: `/${article.data.lang}/blog/${slug}`,
        tags: article.data.tags,
        lang: article.data.lang,
      };
    }),
    ...notes.map((note) => {
      const slug = stripLocaleSlug(note.id);
      const isPt = note.data.lang === 'pt';
      return {
        type: isPt ? `Nota (${note.data.category})` : `Note (${note.data.category})`,
        title: note.data.title,
        description: isPt
          ? `Anotação sobre ${note.data.category}`
          : `Engineering note on ${note.data.category}`,
        url: `/${note.data.lang}/${isPt ? 'notas' : 'notes'}/${slug}`,
        tags: note.data.tags,
        lang: note.data.lang,
      };
    }),
    ...music.map((lesson) => {
      const slug = stripLocaleSlug(lesson.id);
      return {
        type:
          lesson.data.track === 'contrabaixo'
            ? 'Música · Contrabaixo'
            : 'Música · Teoria',
        title: lesson.data.title,
        description: lesson.data.description,
        url: `/${lesson.data.lang}/musica/${slug}`,
        tags: lesson.data.tags,
        lang: lesson.data.lang,
      };
    }),
  ];

  return new Response(JSON.stringify(index), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
