import type { SitemapUrl } from '@/utils/sitemap';
import { buildUrlSet, SITE_URL, xmlResponse } from '@/utils/sitemap';
import { fetchTMDBPopularMovies, fetchTMDBPopularTvShows } from '@/utils/tmdbClient';
import { COLLECTIONS } from '@/data/collections';
import { slugify, itemSlug } from '@/lib/slug';

/**
 * Prerender this sitemap instead of building it per request.
 * `revalidate` controls how often the sitemap is regenerated (seconds).
 * With `force-static` the file is served as a static asset but refreshed hourly.
 */
export const dynamic = 'force-static';
export const revalidate = 86400;

/** Base URL for the site, respecting the environment variable. */
const baseUrl: string = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.movieversepro.xyz').replace(/\/+$/, '');

/** Static pages that should always appear in the sitemap. */
const staticPages = [
  { path: '', changefreq: 'daily' as const, priority: 1.0 },
  { path: '/trending', changefreq: 'daily' as const, priority: 0.9 },
  { path: '/tv', changefreq: 'daily' as const, priority: 0.9 },
  { path: '/top-imdb', changefreq: 'daily' as const, priority: 0.9 },
  { path: '/collections', changefreq: 'weekly' as const, priority: 0.8 },
  { path: '/where-to-watch', changefreq: 'daily' as const, priority: 0.9 },
  { path: '/where-to-watch/usa', changefreq: 'daily' as const, priority: 0.85 },
  { path: '/where-to-watch/uk', changefreq: 'daily' as const, priority: 0.85 },
  { path: '/where-to-watch/india', changefreq: 'daily' as const, priority: 0.85 },
  { path: '/where-to-watch/bangladesh', changefreq: 'daily' as const, priority: 0.85 },
  { path: '/movie-picker', changefreq: 'weekly' as const, priority: 0.85 },
  { path: '/upcoming-2027', changefreq: 'daily' as const, priority: 0.95 },
  { path: '/upcoming-movies', changefreq: 'daily' as const, priority: 0.9 },
] as const;

/** Paths that must NOT appear in the sitemap (already handled via noindex or robots). */
const excludedPaths = new Set(['/watch', '/search', '/login', '/register', '/favorites', '/history']);

/* -------------------------------------------------------------------------- */
/* Helper: build a SitemapUrl for a given path, skipping excluded paths.       */
/* -------------------------------------------------------------------------- */
function makeUrl(path: string): SitemapUrl | null {
  if (excludedPaths.has(path)) return null;
  return {
    loc: `${baseUrl}${path}`,
    changefreq: 'weekly' as const,
    priority: 0.5,
  };
}

/* -------------------------------------------------------------------------- */
/* 1️⃣  Build static + collection URLs                                         */
/* -------------------------------------------------------------------------- */

function buildStaticUrls(): SitemapUrl[] {
  const urls: SitemapUrl[] = [];

  // Add static pages from the list above
  for (const page of staticPages) {
    const url = makeUrl(page.path);
    if (url) urls.push(url);
  }

  // Add each collection slug from the data/collections.ts source
  for (const collection of COLLECTIONS) {
    const path = `/collections/${collection.slug}`;
    const url = makeUrl(path);
    if (path && url) {
      urls.push({
        loc: `${baseUrl}${path}`,
        changefreq: 'weekly' as const,
        priority: 0.7,
        comment: collection.heading,
      });
    }
  }

  return urls;
}

/* -------------------------------------------------------------------------- */
/* 2️⃣  Fetch TMDB popular movies (up to 100)                                 */
/* -------------------------------------------------------------------------- */

async function fetchPopularMovies(): Promise<Array<{ title: string; id: number }>> {
  try {
    const items: Array<{ title: string; id: number }> = [];
    const pages = 5; // 5 pages × 20 items = 100 max
    for (let p = 1; p <= pages; p++) {
      const pageItems = await fetchTMDBPopularMovies(p, 'all', ''); // page, genre, search ''
      items.push(...pageItems);
      if (items.length >= 100) break;
    }
    return items.slice(0, 100);
  } catch {
    return [];
  }
}

/* -------------------------------------------------------------------------- */
/* 3️⃣  Fetch TMDB popular TV shows (up to 100)                               */
/* -------------------------------------------------------------------------- */

async function fetchPopularTVShows(): Promise<Array<{ name: string; id: number }>> {
  try {
    const items: Array<{ name: string; id: number }> = [];
    const pages = 5;
    for (let p = 1; p <= pages; p++) {
      const pageItems = await fetchTMDBPopularTvShows(p, 'all', '');
      items.push(...pageItems);
      if (items.length >= 100) break;
    }
    return items.slice(0, 100);
  } catch {
    return [];
  }
}

/* -------------------------------------------------------------------------- */
/* 4️⃣  Build the full sitemap URL set                                         */
/* -------------------------------------------------------------------------- */

export async function GET() {
  // 1️⃣ Static + collection URLs
  const staticUrls: SitemapUrl[] = buildStaticUrls();

  // 2️⃣ TMDB popular movies
  const popularMovies = await fetchPopularMovies();
  const movieUrls: SitemapUrl[] = popularMovies
    .slice(0, 100)
    .map((m) => {
      const slug = itemSlug(m.title, String(m.id));
      return {
        loc: `${baseUrl}/movie/${slug}`,
        changefreq: 'weekly' as const,
        priority: 0.6,
      };
    });

  // 3️⃣ TMDB popular TV shows
  const popularTV = await fetchPopularTVShows();
  const tvUrls: SitemapUrl[] = popularTV
    .slice(0, 100)
    .map((m) => {
      const slug = itemSlug(m.name, String(m.id));
      return {
        loc: `${baseUrl}/tv/${slug}`,
        changefreq: 'weekly' as const,
        priority: 0.6,
      };
    });

  // 4️⃣ Combine all, ensuring type consistency
  const allUrls: SitemapUrl[] = [...staticUrls, ...movieUrls, ...tvUrls];

  return xmlResponse(buildUrlSet(allUrls));
}