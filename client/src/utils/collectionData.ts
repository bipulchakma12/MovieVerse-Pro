import { TMDB_API_KEY, TMDB_BASE_URL } from '@/utils/tmdbClient';
import type { CollectionSource } from '@/data/collections';

export interface CollectionItem {
  id: string;
  title: string;
  href: string;
  posterUrl: string;
  year: string;
  rating: string;
  vote_average?: number;
  vote_count?: number;
  overview: string;
  type: 'movie' | 'tv';
}

const FALLBACK_POSTER =
  'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=342&q=80';

function slugify(title: string, id: string): string {
  const base = (title || 'title')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
  return `${base || 'title'}-${id}`;
}

function buildEndpoint(source: CollectionSource, page: number): string {
  const key = `api_key=${TMDB_API_KEY}`;

  switch (source.kind) {
    case 'discover': {
      const params = new URLSearchParams({ ...source.params, page: String(page) });
      return `${TMDB_BASE_URL}/discover/${source.media}?${key}&${params.toString()}`;
    }
    case 'trending':
      return `${TMDB_BASE_URL}/trending/${source.media}/${source.window}?${key}&page=${page}`;
    case 'search': {
      const params = new URLSearchParams({ query: source.query, page: String(page) });
      if (source.year) {
        params.set(source.media === 'tv' ? 'first_air_date_year' : 'year', String(source.year));
      }
      return `${TMDB_BASE_URL}/search/${source.media}?${key}&${params.toString()}`;
    }
    case 'now_playing':
      return `${TMDB_BASE_URL}/movie/now_playing?${key}&page=${page}`;
    case 'upcoming':
      return `${TMDB_BASE_URL}/movie/upcoming?${key}&page=${page}`;
    case 'popular':
      return `${TMDB_BASE_URL}/${source.media}/popular?${key}&page=${page}`;
    default:
      return '';
  }
}

/**
 * Fetches a page of TMDB results for a collection definition and maps them to
 * the shape used by the collection grid. Network failures return an empty list
 * so a bad API response never breaks the build or the page.
 */
export async function fetchCollectionItems(
  source: CollectionSource,
  limit = 24
): Promise<CollectionItem[]> {
  try {
    const endpoint = buildEndpoint(source, 1);
    if (!endpoint) return [];

    const response = await fetch(endpoint, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) return [];

    const data = await response.json();
    const results: any[] = Array.isArray(data?.results) ? data.results : [];
    let fallbackType: 'movie' | 'tv' = 'movie';
    if (source.kind === 'discover' || source.kind === 'popular') {
      fallbackType = source.media;
    } else if (source.kind === 'search' && source.media === 'tv') {
      fallbackType = 'tv';
    }

    const items: CollectionItem[] = [];
    const seen = new Set<string>();

    for (const item of results) {
      const type: 'movie' | 'tv' =
        item?.media_type === 'tv' || item?.media_type === 'movie' ? item.media_type : fallbackType;
      const title: string = type === 'tv' ? item?.name || item?.title || '' : item?.title || item?.name || '';
      const id = item?.id ? String(item.id) : '';
      if (!title || !id) continue;

      const dedupeKey = `${type}-${id}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);

      const date: string = type === 'tv' ? item?.first_air_date || '' : item?.release_date || '';
      const year = date ? date.slice(0, 4) : '';

      items.push({
        id,
        title,
        href: `/${type}/${slugify(title, id)}`,
        posterUrl: item?.poster_path
          ? `https://image.tmdb.org/t/p/w342${item.poster_path}`
          : FALLBACK_POSTER,
        year,
        rating:
          typeof item?.vote_average === 'number' && item.vote_average > 0
            ? item.vote_average.toFixed(1)
            : '',
        vote_average: typeof item?.vote_average === 'number' ? item.vote_average : undefined,
        vote_count: typeof item?.vote_count === 'number' ? item.vote_count : undefined,
        overview: item?.overview || '',
        type,
      });

      if (items.length >= limit) break;
    }

    return items;
  } catch {
    return [];
  }
}
