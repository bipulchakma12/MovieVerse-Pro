import { buildUrlSet, fetchTmdbItems, mediaSlug, SITE_URL, xmlResponse, type SitemapUrl } from '@/utils/sitemap';

export const dynamic = 'force-static';
export const revalidate = 86400;

export async function GET() {
  // Pull a wider slice of the catalogue (TMDB caps discover at 500 pages).
  // 20 pages ≈ 400 popular titles, plus the trending/top-imdb sitemaps, so the
  // detail pages that actually receive traffic are all discoverable.
  const items = await fetchTmdbItems('/discover/movie', 20, {
    sort_by: 'popularity.desc',
    'vote_count.gte': '50',
  });

  const urls: SitemapUrl[] = items.map((item) => ({
    loc: `${SITE_URL}/movie/${mediaSlug(item.title, item.id, 'movie')}`,
    changefreq: 'weekly',
    priority: 0.8,
  }));

  return xmlResponse(buildUrlSet(urls));
}
