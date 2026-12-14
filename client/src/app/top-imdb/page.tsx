import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { FaqSection } from '@/components/FaqSection';
import { MediaPosterCard } from '@/components/MediaPosterCard';
import { MOVIE_GENRE_MAP, TMDB_API_KEY, TMDB_BASE_URL } from '@/utils/tmdbClient';

const SITE_URL = 'https://www.movieversepro.xyz';

interface TopImdbMovie {
  id: number;
  title: string;
  overview: string;
  vote_average: number;
  vote_count: number;
  release_date: string | null;
  poster_path: string | null;
}

interface TopImdbResult {
  movies: TopImdbMovie[];
  totalCount: number;
  failed: boolean;
}

/** Genres offered as server-rendered filter links (names map to TMDB ids). */
const GENRES = [
  'action',
  'sci-fi',
  'drama',
  'thriller',
  'adventure',
  'animation',
  'crime',
  'comedy',
  'fantasy',
  'romance',
  'mystery',
] as const;

const GENRE_LABELS: Record<string, string> = {
  action: 'Action',
  'sci-fi': 'Sci-Fi',
  drama: 'Drama',
  thriller: 'Thriller',
  adventure: 'Adventure',
  animation: 'Animation',
  crime: 'Crime',
  comedy: 'Comedy',
  fantasy: 'Fantasy',
  romance: 'Romance',
  mystery: 'Mystery',
};

const TOP_IMDB_FAQS = [
  {
    question: 'What does the Top IMDb list mean?',
    answer:
      'It ranks movies by average audience rating on the familiar 10-point scale. Only titles with at least 1,000 votes are included, which filters out obscure films with inflated scores.',
  },
  {
    question: 'How are the top IMDb movies ranked?',
    answer:
      'Films are sorted by vote average from highest to lowest, with a minimum vote threshold for credibility. The list refreshes regularly, so ratings and positions change as new votes arrive.',
  },
  {
    question: 'Are these the highest rated movies of all time?',
    answer:
      'Largely, yes. The list covers the highest rated movies ever by audience score, from modern blockbusters to classics. Use the genre filter to see the top-rated films in each category.',
  },
];

/** Server Component: Top IMDb Movies Page */
export const revalidate = 3600;

/**
 * Fetch top rated movies from TMDB server-side.
 *
 * Uses the shared TMDB client key/base URL (same auth method as the rest of the
 * app). A failed or empty response is retried with `cache: 'no-store'` so a
 * transient TMDB error never gets baked into the cache as "no movies".
 */
async function fetchTopImdbMovies(
  page = 1,
  genre = 'all'
): Promise<TopImdbResult> {
  const params = new URLSearchParams({
    api_key: TMDB_API_KEY,
    page: String(page),
    language: 'en-US',
    sort_by: 'vote_average.desc',
    'vote_count.gte': '1000',
    include_adult: 'false',
  });

  const genreId = genre !== 'all' ? MOVIE_GENRE_MAP[genre] : undefined;
  if (genreId) params.set('with_genres', String(genreId));

  const url = `${TMDB_BASE_URL}/discover/movie?${params.toString()}`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    let response = await fetch(url, {
      signal: controller.signal,
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      response = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    }

    if (!response.ok) {
      console.error('TMDB discover failed', {
        status: response.status,
        statusText: response.statusText,
        genre,
      });
      return { movies: [], totalCount: 0, failed: true };
    }

    const data = await response.json();
    const movies: TopImdbMovie[] = (data.results || [])
      .slice(0, 20)
      .map((m: any) => ({
        id: m.id,
        title: m.title || 'Unknown Title',
        overview: m.overview || '',
        vote_average: m.vote_average || 0,
        vote_count: m.vote_count || 0,
        release_date: m.release_date || null,
        poster_path: m.poster_path || null,
      }));

    return {
      movies,
      totalCount: data.total_results || movies.length,
      failed: false,
    };
  } catch (error) {
    console.error('Failed to fetch top IMDb movies:', error);
    return { movies: [], totalCount: 0, failed: true };
  } finally {
    clearTimeout(timeoutId);
  }
}

/** ItemList JSON-LD for the first 20 movies */
function itemListJsonLd(movies: TopImdbMovie[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Top IMDb Movies — Highest Rated Films',
    url: `${SITE_URL}/top-imdb`,
    numberOfItems: movies.length,
    itemListElement: movies.slice(0, 20).map((movie, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      url: `${SITE_URL}/movie/${movie.id}`,
      name: movie.title,
    })),
  };
}

interface TopImdbPageProps {
  searchParams?: { genre?: string | string[] };
}

/** Server Component: Top IMDb Movies Page */
export default async function TopImdbPage({ searchParams }: TopImdbPageProps) {
  const rawGenre = Array.isArray(searchParams?.genre)
    ? searchParams?.genre[0]
    : searchParams?.genre;
  const requestedGenre = (rawGenre || '').toLowerCase();
  const activeGenre = MOVIE_GENRE_MAP[requestedGenre] ? requestedGenre : 'all';

  const { movies, totalCount, failed } = await fetchTopImdbMovies(1, activeGenre);
  const activeLabel = activeGenre === 'all' ? 'All Genres' : GENRE_LABELS[activeGenre];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 space-y-6 sm:space-y-8">
      {movies.length > 0 && <JsonLd data={itemListJsonLd(movies)} />}

      {/* Title Header + Genre Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h1 className="text-2xl sm:text-4xl font-black text-white flex items-center gap-2.5">
            <span className="text-rose-500" aria-hidden="true">★</span>
            <span>Top IMDb Movies — Highest Rated Films of All Time</span>
          </h1>
        </div>

        {/* Genre Filter — server-rendered links, no client JS needed */}
        <nav
          aria-label="Filter top movies by genre"
          className="relative z-10 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none"
        >
          <Link
            href="/top-imdb"
            aria-current={activeGenre === 'all' ? 'page' : undefined}
            className={`relative overflow-hidden px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-300 transform hover:scale-105 active:scale-95 ${
              activeGenre === 'all'
                ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-lg shadow-rose-600/30 font-black'
                : 'bg-white/5 text-slate-300 border border-white/10 hover:border-rose-500/50 hover:shadow-md hover:shadow-rose-500/10'
            }`}
          >
            All Genres
          </Link>

          {GENRES.map((genre) => {
            const isActive = activeGenre === genre;
            return (
              <Link
                key={genre}
                href={`/top-imdb?genre=${genre}`}
                aria-current={isActive ? 'page' : undefined}
                className={`relative overflow-hidden px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-300 transform hover:scale-105 active:scale-95 ${
                  isActive
                    ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-lg shadow-rose-600/30 font-black'
                    : 'bg-white/5 text-slate-300 border border-white/10 hover:border-rose-500/50 hover:shadow-md hover:shadow-rose-500/10'
                }`}
              >
                {GENRE_LABELS[genre]}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Editorial intro for SEO and topical relevance */}
      <p className="text-sm sm:text-base text-slate-300 max-w-3xl">
        The Top IMDb Movies list on MovieVerse Pro is ranked by average rating
        among movies with at least 1,000 votes, so only widely-rated films
        appear. Refreshed regularly from TMDB data, it reflects the
        highest-rated streaming movies available online. Use the genre filter to
        browse the highest rated{' '}
        {activeLabel === 'All Genres' ? 'movies' : `${activeLabel} movies`} of
        all time, then open any title for cast, release date and where to
        watch. Every entry links to full ratings, trailers and streaming
        options, making it easy to find top movies 2026 and timeless classics.
        {totalCount > 0 && (
          <span className="block mt-2 text-xs text-slate-400">
            {totalCount.toLocaleString('en-US')} rated movies match this filter.
          </span>
        )}
      </p>

      {/* Movie Grid */}
      <section aria-label="Top IMDb Movies List">
        {movies.length > 0 ? (
          <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {movies.map((movie, index) => (
              <li key={movie.id} className="group h-full">
                <MediaPosterCard
                  href={`/movie/${movie.id}`}
                  title={movie.title}
                  posterUrl={
                    movie.poster_path
                      ? `https://image.tmdb.org/t/p/w342${movie.poster_path}`
                      : null
                  }
                  rating={movie.vote_average}
                  year={movie.release_date ? movie.release_date.slice(0, 4) : null}
                  meta={
                    movie.vote_count > 0
                      ? `${movie.vote_count.toLocaleString('en-US')} votes`
                      : null
                  }
                  type="movie"
                  rank={index + 1}
                  ariaLabel={`View ${movie.title} — rank #${index + 1} on Top IMDb`}
                  linkTitle={`${movie.title} — ${movie.vote_average.toFixed(1)}/10`}
                  eager={index < 6}
                />
              </li>
            ))}
          </ul>
        ) : (
          <div className="py-20 text-center select-none">
            <div className="w-16 h-16 rounded-2xl bg-slate-900 flex items-center justify-center mx-auto mb-6">
              <span className="text-3xl text-slate-400" aria-hidden="true">
                🎬
              </span>
            </div>
            {failed ? (
              <>
                <h2 className="text-xl font-black text-slate-200">
                  Could not load movies
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  Something went wrong while fetching the list. Please refresh the
                  page or try again later.
                </p>
                <Link
                  href="/top-imdb"
                  className="mt-6 inline-flex rounded-full border border-white/15 px-4 py-2 text-xs font-bold text-slate-200 transition-colors hover:border-rose-500/60 hover:text-white"
                >
                  Try again
                </Link>
              </>
            ) : (
              <>
                <h2 className="text-xl font-black text-slate-200">
                  No movies found for this genre
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  This filter has no rated titles right now. Try another genre or
                  browse the full list.
                </p>
                <Link
                  href="/top-imdb"
                  className="mt-6 inline-flex rounded-full border border-white/15 px-4 py-2 text-xs font-bold text-slate-200 transition-colors hover:border-rose-500/60 hover:text-white"
                >
                  View all genres
                </Link>
              </>
            )}
          </div>
        )}
      </section>

      <FaqSection
        id="top-imdb-faq"
        heading="Top IMDb movies — frequently asked questions"
        items={TOP_IMDB_FAQS}
      />
    </div>
  );
}
