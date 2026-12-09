import { getCollection, type CollectionEntry } from 'astro:content';

export type Locale = 'pt' | 'en';

export function stripLocaleSlug(id: string): string {
  return id.replace(/^(pt\/|en\/)/, '').replace(/\.(md|mdx)$/, '');
}

function shouldIncludeDrafts(): boolean {
  return import.meta.env.INCLUDE_DRAFTS === 'true';
}

export async function getPublishedArticles(
  lang?: Locale
): Promise<CollectionEntry<'articles'>[]> {
  const includeDrafts = shouldIncludeDrafts();
  const entries = await getCollection(
    'articles',
    (entry) =>
      (includeDrafts || !entry.data.draft) &&
      (!lang || entry.data.lang === lang)
  );
  return entries.sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );
}

export async function getPublishedNotes(
  lang?: Locale
): Promise<CollectionEntry<'notes'>[]> {
  const includeDrafts = shouldIncludeDrafts();
  const entries = await getCollection(
    'notes',
    (entry) =>
      (includeDrafts || !entry.data.draft) &&
      (!lang || entry.data.lang === lang)
  );
  return entries.sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );
}

export async function getPublishedMusic(
  lang?: Locale
): Promise<CollectionEntry<'music'>[]> {
  const includeDrafts = shouldIncludeDrafts();
  const entries = await getCollection(
    'music',
    (entry) =>
      (includeDrafts || !entry.data.draft) &&
      (!lang || entry.data.lang === lang)
  );
  return entries.sort((a, b) => a.data.lessonNumber - b.data.lessonNumber);
}

export async function getProjects(
  lang: Locale,
  options?: { featuredOnly?: boolean }
): Promise<CollectionEntry<'projects'>[]> {
  const entries = await getCollection(
    'projects',
    (entry) =>
      entry.data.lang === lang &&
      (!options?.featuredOnly || entry.data.featured)
  );
  return entries.sort((a, b) => a.data.order - b.data.order);
}
