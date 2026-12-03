/**
 * Small, client-safe helpers that map movie/TV metadata to the SEO collection
 * pages. Keeping the mapping in one place lets detail pages link contextually
 * without bundling the full collection copy into the client.
 */

const GENRE_COLLECTION_SLUGS: Record<string, string> = {
  action: 'action-movies',
  horror: 'horror-movies',
  comedy: 'comedy-movies',
  romance: 'romance-movies',
  animation: 'animated-movies',
  animated: 'animated-movies',
  zombie: 'zombie-movies',
};

/** Returns the collection href for a TMDB genre name, or null when unmapped. */
export function genreCollectionHref(genreName: string): string | null {
  const key = (genreName || '').trim().toLowerCase();
  const slug = GENRE_COLLECTION_SLUGS[key];
  return slug ? `/collections/${slug}` : null;
}

export interface DetailCollectionLink {
  label: string;
  href: string;
}

/** Evergreen links shown on every movie detail page. */
export const MOVIE_DETAIL_LINKS: DetailCollectionLink[] = [
  { label: 'New Movies', href: '/collections/new-movies' },
  { label: 'Free Movies', href: '/collections/free-movies' },
  { label: 'Movies 2024', href: '/collections/movies-2024' },
  { label: 'Movies 2025', href: '/collections/movies-2025' },
  { label: 'Best New Movies', href: '/collections/best-new-movies' },
];

/** Evergreen links shown on every TV detail page. */
export const TV_DETAIL_LINKS: DetailCollectionLink[] = [
  { label: 'TV Shows', href: '/collections/tv-shows' },
  { label: 'Netflix TV Shows', href: '/collections/netflix-tv-shows' },
  { label: 'Movies Out Now', href: '/collections/movies-out-now' },
  { label: 'Free Movies', href: '/collections/free-movies' },
  { label: 'All Collections', href: '/collections' },
];
