import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { MediaPosterCard } from '@/components/MediaPosterCard';
import { FaqSection } from '@/components/FaqSection';
import { TMDB_API_KEY, TMDB_BASE_URL } from '@/utils/tmdbClient';

const SITE_URL = 'https://www.movieversepro.xyz';

interface TvShowItem {
  id: number;
  name: string;
  overview: string;
  vote_average: number;
  vote_count: number;
  first_air_date: string | null;
  poster_path: string | null;
}

interface TvResult {
  shows: TvShowItem[];
  totalCount: number;
  failed: boolean;
}

/** Genre ID mapping (TMDB TV genre IDs) */
const TV_GENRE_ID_MAP: Record<string, number> = {
  action: 10759,
  drama: 18,
  comedy: 35,
  'sci-fi': 10765,
  animation: 16,
  crime: 80,
  mystery: 9648,
};

/** Reverse map: genre ID -> display name */
const TV_GENRE_NAME_MAP: Record<number, string> = {
  10759: 'Action',
  18: 'Drama',
  35: 'Comedy',
  10765: 'Sci-Fi',
  16: 'Animation',
  80: 'Crime',
  9648: 'Mystery',
};

const TV_GENRE_ORDER = ['action', 'drama', 'comedy', 'sci-fi', 'animation', 'crime', 'mystery'];

const TV_FAQS = [
  {
    question: 'What are the most popular TV shows in 2026?',
    answer:
      'This list shows the most popular TV shows of 2026, ranked by audience ratings and current demand. It mixes returning hits with brand-new series, so you can see what everyone is streaming right now.',
  },
  {
    question: 'How are these TV shows ranked?',
    answer:
      'Shows are ordered using TMDB ratings, vote counts and recent popularity. Titles with strong engagement move up the list, while older or less-watched series drop down.',
  },
  {
    question: 'Can I watch these popular series online in HD?',
    answer:
      'Yes. Open any show to view seasons, episode counts, cast and the platforms streaming it. We point you to legal HD options in your region rather than hosting episodes ourselves.',
  },
];

/** Server Component: TV Shows Page */
export const revalidate = 3600;

/**
 * Fetch TV shows from TMDB server-side.
 *
 * `/tv/popular` does not accept `with_genres`, so a genre filter switches to
 * `/discover/tv`. Failed requests are retried with `cache: 'no-store'` so an
 * outage is never cached as an empty list.
 */
async function fetchTvShows(
  page = 1,
  genreId?: number
): Promise<TvResult> {
  const params = new URLSearchParams({
    api_key: TMDB_API_KEY,
    page: String(page),
    language: 'en-US',
    include_adult: 'false',
  });

  let endpoint = `${TMDB_BASE_URL}/tv/popular`;
  if (genreId) {
    endpoint = `${TMDB_BASE_URL}/discover/tv`;
    params.set('with_genres', String(genreId));
    params.set('sort_by', 'popularity.desc');
    params.set('vote_count.gte', '50');
  }

  const url = `${endpoint}?${params.toString()}`;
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
      console.error('TMDB TV fetch failed', {
        status: response.status,
        statusText: response.statusText,
        genreId,
      });
      return { shows: [], totalCount: 0, failed: true };
    }

    const data = await response.json();
    const shows: TvShowItem[] = (data.results || [])
      .slice(0, 20)
      .map((s: any) => ({
        id: s.id,
        name: s.name || 'Unknown Show',
        overview: s.overview || '',
        vote_average: s.vote_average || 0,
        vote_count: s.vote_count || 0,
        first_air_date: s.first_air_date || null,
        poster_path: s.poster_path || null,
      }));

    return {
      shows,
      totalCount: data.total_results || shows.length,
      failed: false,
    };
  } catch (error) {
    console.error('Failed to fetch TV shows:', error);
    return { shows: [], totalCount: 0, failed: true };
  } finally {
    clearTimeout(timeoutId);
  }
}

/** ItemList JSON-LD for the first 20 shows */
function itemListJsonLd(shows: TvShowItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Popular TV Shows 2026/2027',
    url: `${SITE_URL}/tv`,
    numberOfItems: shows.length,
    itemListElement: shows.slice(0, 20).map((show, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      url: `${SITE_URL}/tv/${show.id}`,
      name: show.name,
    })),
  };
}

interface TvPageProps {
  searchParams?: { genre?: string | string[] };
}

/** Server Component: TV Shows Page */
export default async function TvPage({ searchParams }: TvPageProps) {
  const rawGenre = Array.isArray(searchParams?.genre)
    ? searchParams?.genre[0]
    : searchParams?.genre;
  const requestedId = Number(rawGenre);
  const activeGenreId =
    Number.isFinite(requestedId) && TV_GENRE_NAME_MAP[requestedId]
      ? requestedId
      : undefined;

  const { shows, totalCount, failed } = await fetchTvShows(1, activeGenreId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 space-y-6 sm:space-y-8">
      {shows.length > 0 && <JsonLd data={itemListJsonLd(shows)} />}

      {/* Title Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h1 className="text-2xl sm:text-4xl font-black text-white flex items-center gap-2.5">
            <span className="text-sky-500">Popular TV Shows</span> 2026 —
            Trending Series, Cast &amp; Where to Watch
          </h1>
        </div>
      </div>

      {/* Editorial intro for SEO and NLP topical relevance */}
      <p className="text-sm sm:text-base text-slate-300 max-w-3xl">
        Watch TV shows online in HD on MovieVerse Pro. Stream popular series 2026
        and HD web series updated daily with top-rated episodes and trending
        dramas. This popular TV shows list ranks every series by audience ratings
        and current demand, making it easier to decide what to watch next. Filter
        by genre, then open any show for seasons, cast and where to watch. From
        global hits to new releases, the best TV shows of 2026 are one click away.
        {totalCount > 0 && (
          <span className="block mt-2 text-xs text-slate-400">
            {totalCount.toLocaleString('en-US')} series available in this list.
          </span>
        )}
      </p>

      {/* Genre Filter Section - server-rendered links */}
      <nav
        aria-label="Filter TV shows by genre"
        className="flex items-center gap-2.5 overflow-x-auto pb-3 scrollbar-none"
      >
        <Link
          href="/tv"
          aria-current={!activeGenreId ? 'page' : undefined}
          className={`relative overflow-hidden px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-300 transform hover:scale-105 active:scale-95 ${
            !activeGenreId
              ? 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white shadow-lg shadow-sky-500/30 font-black'
              : 'bg-white/5 text-slate-300 border border-white/10 hover:border-sky-500/50 hover:shadow-md hover:shadow-sky-500/10'
          }`}
        >
          All Genres
        </Link>

        {TV_GENRE_ORDER.map((genre) => {
          const genreId = TV_GENRE_ID_MAP[genre];
          const isActive = activeGenreId === genreId;
          return (
            <Link
              key={genreId}
              href={`/tv?genre=${genreId}`}
              aria-current={isActive ? 'page' : undefined}
              className={`relative overflow-hidden px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-300 transform hover:scale-105 active:scale-95 ${
                isActive
                  ? 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white shadow-lg shadow-sky-500/30 font-black'
                  : 'bg-white/5 text-slate-300 border border-white/10 hover:border-sky-500/50 hover:shadow-md hover:shadow-sky-500/10'
              }`}
            >
              {TV_GENRE_NAME_MAP[genreId]}
            </Link>
          );
        })}
      </nav>

      {/* TV Series Grid */}
      <section aria-label="TV Shows List">
        {shows.length > 0 ? (
          <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {shows.map((show, index) => (
              <li key={show.id} className="group h-full">
                <MediaPosterCard
                  href={`/tv/${show.id}`}
                  title={show.name}
                  posterUrl={
                    show.poster_path
                      ? `https://image.tmdb.org/t/p/w342${show.poster_path}`
                      : null
                  }
                  rating={show.vote_average}
                  year={
                    show.first_air_date ? show.first_air_date.slice(0, 4) : null
                  }
                  meta={
                    show.vote_count > 0
                      ? `${show.vote_count.toLocaleString('en-US')} votes`
                      : null
                  }
                  type="tv"
                  ariaLabel={`View ${show.name} — TV series`}
                  linkTitle={`${show.name} — ${show.vote_average.toFixed(1)}/10`}
                  eager={index < 6}
                />
              </li>
            ))}
          </ul>
        ) : (
          <div className="py-20 text-center select-none">
            <div className="w-16 h-16 rounded-2xl bg-slate-900 flex items-center justify-center mx-auto mb-6">
              <span className="text-3xl text-slate-400" aria-hidden="true">
                📺
              </span>
            </div>
            {failed ? (
              <>
                <h2 className="text-xl font-black text-slate-200">
                  Could not load TV shows
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  Something went wrong while fetching the list. Please refresh the
                  page or try again later.
                </p>
                <Link
                  href="/tv"
                  className="mt-6 inline-flex rounded-full border border-white/15 px-4 py-2 text-xs font-bold text-slate-200 transition-colors hover:border-sky-500/60 hover:text-white"
                >
                  Try again
                </Link>
              </>
            ) : (
              <>
                <h2 className="text-xl font-black text-slate-200">
                  No TV shows found
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  Try adjusting the genre filter or check back later for new
                  releases.
                </p>
                <Link
                  href="/tv"
                  className="mt-6 inline-flex rounded-full border border-white/15 px-4 py-2 text-xs font-bold text-slate-200 transition-colors hover:border-sky-500/60 hover:text-white"
                >
                  View all genres
                </Link>
              </>
            )}
          </div>
        )}
      </section>

      <FaqSection
        id="tv-faq"
        heading="Popular TV shows — frequently asked questions"
        items={TV_FAQS}
      />
    </div>
  );
}
