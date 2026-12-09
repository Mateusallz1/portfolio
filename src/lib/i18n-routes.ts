import type { Locale } from './content';

export interface AlternateUrls {
  pt?: string;
  en?: string;
}

export interface LocaleNavigation {
  switchLangUrl: string;
  alternateUrls: AlternateUrls;
}

interface RoutePair {
  pt: string;
  en: string;
}

const EXACT_ROUTE_PAIRS: RoutePair[] = [
  { pt: '/pt', en: '/en' },
  { pt: '/pt/projetos', en: '/en/projects' },
  { pt: '/pt/servicos', en: '/en/resume' },
  { pt: '/pt/blog', en: '/en/blog' },
  { pt: '/pt/notas', en: '/en/notes' },
];

function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
}

export function resolveLocaleNavigation(
  pathname: string,
  lang: Locale
): LocaleNavigation {
  const normalized = normalizePath(pathname);

  const exactPair = EXACT_ROUTE_PAIRS.find(
    (pair) => pair.pt === normalized || pair.en === normalized
  );
  if (exactPair) {
    return {
      switchLangUrl: lang === 'pt' ? exactPair.en : exactPair.pt,
      alternateUrls: { pt: exactPair.pt, en: exactPair.en },
    };
  }

  let switchLangUrl = lang === 'pt' ? '/en' : '/pt';
  if (normalized.startsWith('/pt/blog/')) {
    switchLangUrl = '/en/blog';
  } else if (normalized.startsWith('/en/blog/')) {
    switchLangUrl = '/pt/blog';
  } else if (normalized.startsWith('/pt/notas/')) {
    switchLangUrl = '/en/notes';
  } else if (normalized.startsWith('/en/notes/')) {
    switchLangUrl = '/pt/notas';
  } else if (normalized.startsWith('/pt/projetos/')) {
    switchLangUrl = '/en/projects';
  } else if (normalized.startsWith('/en/projects/')) {
    switchLangUrl = '/pt/projetos';
  }

  return {
    switchLangUrl,
    alternateUrls: lang === 'pt' ? { pt: normalized } : { en: normalized },
  };
}
