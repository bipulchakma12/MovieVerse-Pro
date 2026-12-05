import { buildUrlSet, SITE_URL, xmlResponse, type ChangeFrequency, type SitemapUrl } from '@/utils/sitemap';
import { COLLECTIONS } from '@/data/collections';

/**
 * Prerender this sitemap instead of building it per request.
 *
 * With `force-dynamic` every Googlebot/Bingbot fetch had to hit a cold
 * serverless function. Prerendering removes that failure mode (Search Console
 * reported "Couldn't fetch") while `revalidate` still refreshes `lastmod`
 * hourly.
 */
export const dynamic = 'force-static';
export const revalidate = 3600;

/**
 * Keep this list in sync with the main navigation.
 * The `label` is only written as an XML comment so humans can see which
 * navigation item each URL belongs to — Google ignores comments.
 */
const YEARS = ['2024', '2025', '2026', '2027'] as const;

const GENRE_PAGES: Array<{ path: string; label: string }> = [
  { path: '/horror-movies', label: 'Horror Movies' },
  { path: '/action-movies', label: 'Action Movies' },
  { path: '/comedy-movies', label: 'Comedy Movies' },
  { path: '/romance-movies', label: 'Romance Movies' },
  { path: '/animated-movies', label: 'Animated Movies' },
  { path: '/zombie-movies', label: 'Zombie Movies' },
  { path: '/thriller-movies', label: 'Thriller Movies' },
  { path: '/sci-fi-movies', label: 'Sci-Fi Movies' },
];

const LANGUAGE_PAGES: Array<{ path: string; label: string }> = [
  { path: '/hollywood-movies', label: 'Hollywood Movies' },
  { path: '/bollywood-movies', label: 'Bollywood Movies' },
  { path: '/tollywood-movies', label: 'Tollywood Movies' },
  { path: '/hindi-movies', label: 'Hindi Movies' },
  { path: '/tamil-movies', label: 'Tamil Movies' },
  { path: '/telugu-movies', label: 'Telugu Movies' },
  { path: '/malayalam-movies', label: 'Malayalam Movies' },
  { path: '/korean-movies', label: 'Korean Movies' },
];

const SPECIAL_PAGES: Array<{ path: string; label: string; changefreq: ChangeFrequency; priority: number }> = [
  { path: '/upcoming-movies', label: 'Upcoming Movies', changefreq: 'daily', priority: 0.85 },
  { path: '/movie-reviews', label: 'Movie Reviews', changefreq: 'weekly', priority: 0.8 },
  { path: '/movie-news', label: 'Movie News', changefreq: 'daily', priority: 0.8 },
  { path: '/legal-streaming-guide', label: 'Legal Streaming Guide', changefreq: 'monthly', priority: 0.7 },
];

const MAIN_PAGES: Array<{ path: string; label: string; changefreq: ChangeFrequency; priority: number }> = [
  { path: '', label: 'Home', changefreq: 'daily', priority: 1.0 },
  { path: '/trending', label: 'Movies', changefreq: 'daily', priority: 0.9 },
  { path: '/tv', label: 'TV Shows', changefreq: 'daily', priority: 0.9 },
  { path: '/top-imdb', label: 'Top IMDB', changefreq: 'daily', priority: 0.9 },
  { path: '/collections', label: 'Browse Collections', changefreq: 'weekly', priority: 0.8 },
  ...YEARS.map((year) => ({
    path: `/movies/${year}`,
    label: `Movies ${year}`,
    changefreq: 'weekly' as ChangeFrequency,
    priority: 0.85,
  })),
  ...GENRE_PAGES.map((page) => ({
    path: page.path,
    label: page.label,
    changefreq: 'weekly' as ChangeFrequency,
    priority: 0.8,
  })),
  ...LANGUAGE_PAGES.map((page) => ({
    path: page.path,
    label: page.label,
    changefreq: 'weekly' as ChangeFrequency,
    priority: 0.8,
  })),
  ...SPECIAL_PAGES,
  ...COLLECTIONS.map((collection) => ({
    path: `/collections/${collection.slug}`,
    label: collection.heading,
    changefreq: 'weekly' as ChangeFrequency,
    priority: 0.7,
  })),
];

export function GET() {
  const urls: SitemapUrl[] = MAIN_PAGES.map((page) => ({
    loc: `${SITE_URL}${page.path}`,
    changefreq: page.changefreq,
    priority: page.priority,
    comment: page.label,
  }));

  return xmlResponse(buildUrlSet(urls));
}
