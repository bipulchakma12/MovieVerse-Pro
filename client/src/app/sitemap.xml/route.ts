import { buildUrlSet, SITE_URL, xmlResponse, type ChangeFrequency, type SitemapUrl } from '@/utils/sitemap';
import { COLLECTIONS } from '@/data/collections';
import { UPCOMING_2027 } from '@/data/upcoming2027';
import { WATCH_COUNTRIES } from '@/utils/watchProviders';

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
  { path: '/top-movies-to-watch-2026', label: 'Top Movies to Watch in 2026', changefreq: 'weekly', priority: 0.9 },
  { path: '/upcoming-movies', label: 'Upcoming Movies', changefreq: 'daily', priority: 0.9 },
  { path: '/upcoming-2027', label: 'Upcoming Movies 2027', changefreq: 'daily', priority: 0.95 },
  { path: '/where-to-watch', label: 'Where to Watch by Country', changefreq: 'daily', priority: 0.9 },
  { path: '/movie-picker', label: 'What Movie Should I Watch?', changefreq: 'weekly', priority: 0.85 },
  { path: '/movie-reviews', label: 'Movie Reviews', changefreq: 'weekly', priority: 0.8 },
  { path: '/movie-news', label: 'Movie News', changefreq: 'daily', priority: 0.8 },
  { path: '/legal-streaming-guide', label: 'Legal Streaming Guide', changefreq: 'monthly', priority: 0.7 },
];

/**
 * High-priority commercial landing pages that must be crawled first.
 * Ordered explicitly so the priority trend is visible to anyone reading the
 * sitemap, and excluded from the generated collection list to avoid duplicates.
 */
const PRIORITY_COLLECTION_ORDER = [
  'the-odyssey',
  'toy-story-5',
  'dhurandhar-the-revenge',
  'ramayana-part-1',
  'jailer-2',
  'avengers-doomsday',
  'spider-man-brand-new-day',
  'khalnayok',
];

const PRIORITY_COLLECTION_SLUGS = new Set(PRIORITY_COLLECTION_ORDER);

const MAIN_PAGES: Array<{ path: string; label: string; changefreq: ChangeFrequency; priority: number }> = [
  { path: '', label: 'Home', changefreq: 'daily', priority: 1.0 },
  { path: '/trending', label: 'Movies', changefreq: 'daily', priority: 0.9 },
  { path: '/tv', label: 'TV Shows', changefreq: 'daily', priority: 0.9 },
  { path: '/top-imdb', label: 'Top IMDB', changefreq: 'daily', priority: 0.9 },
  { path: '/whats-on-tv', label: "What's On TV & Streaming", changefreq: 'daily', priority: 0.9 },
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
  // Country streaming hubs (USA, UK, India, Bangladesh)
  ...WATCH_COUNTRIES.map((country) => ({
    path: `/where-to-watch/${country.slug}`,
    label: `Where to Watch in ${country.name}`,
    changefreq: 'daily' as ChangeFrequency,
    priority: 0.85,
  })),
  // Early-indexing 2027 title pages
  ...UPCOMING_2027.map((item) => ({
    path: `/upcoming-2027/${item.slug}`,
    label: `${item.title} (2027) — Expected Release Date`,
    changefreq: 'weekly' as ChangeFrequency,
    priority: 0.8,
  })),
  // Remaining collections (priority trends are promoted separately below).
  ...COLLECTIONS.filter((collection) => !PRIORITY_COLLECTION_SLUGS.has(collection.slug)).map((collection) => ({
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

  // Promote the priority trend collections to the top of the sitemap so
  // crawlers see the highest-value commercial pages first.
  const promoted: SitemapUrl[] = [];
  for (const slug of PRIORITY_COLLECTION_ORDER) {
    const collection = COLLECTIONS.find((item) => item.slug === slug);
    if (!collection) continue;
    promoted.push({
      loc: `${SITE_URL}/collections/${collection.slug}`,
      changefreq: 'daily',
      priority: 0.9,
      comment: `Priority trend — ${collection.heading}`,
    });
  }

  return xmlResponse(buildUrlSet([...promoted, ...urls]));
}
