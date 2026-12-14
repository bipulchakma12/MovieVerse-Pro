import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { TMDB_API_KEY, TMDB_BASE_URL } from '@/utils/tmdbClient';

const SITE_URL = 'https://www.movieversepro.xyz';
const PAGE_PATH = '/top-movies-to-watch-2026';
const PAGE_URL = `${SITE_URL}${PAGE_PATH}`;

/** Refresh the rankings a few times per day. */
export const revalidate = 21600;

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

interface ListicleMovie {
  id: number;
  title: string;
  year: number;
  releaseDate: string;
  releaseLabel: string;
  genres: string[];
  cast: string[];
  director: string | null;
  platform: string;
  synopsis: string;
  posterUrl: string | null;
  rating: number;
}

function formatReleaseDate(iso: string | null | undefined): string {
  if (!iso) return 'To be announced';
  const [year, month, day] = iso.split('-').map(Number);
  if (!year || !month || !day || !MONTHS[month - 1]) return iso;
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

/** Pick the most useful streaming / rental labels for a movie. */
function resolvePlatform(providers: any): string {
  const results = providers?.results || {};
  const region = results.US || results.GB || results.IN || null;
  if (!region) return 'In theaters / not yet streaming';

  const flatrate: string[] = (region.flatrate || []).map((p: any) => p.provider_name).filter(Boolean);
  if (flatrate.length > 0) return flatrate.slice(0, 2).join(' · ');

  const rent: string[] = (region.rent || []).map((p: any) => p.provider_name).filter(Boolean);
  if (rent.length > 0) return `${rent.slice(0, 2).join(' · ')} (rent or buy)`;

  const buy: string[] = (region.buy || []).map((p: any) => p.provider_name).filter(Boolean);
  if (buy.length > 0) return `${buy.slice(0, 2).join(' · ')} (buy)`;

  return 'In theaters / not yet streaming';
}

/**
 * Build the listicle from live TMDB data.
 *
 * The discover call gives us the most popular 2026 releases, then each movie is
 * expanded with credits and watch providers. Everything is cached for six hours
 * so the page stays fast while the rankings remain fresh.
 */
async function fetchTopMovies2026(limit = 10): Promise<ListicleMovie[]> {
  const listUrl = `${TMDB_BASE_URL}/discover/movie?api_key=${TMDB_API_KEY}&primary_release_year=2026&sort_by=popularity.desc&vote_count.gte=100&language=en-US&include_adult=false&page=1`;

  try {
    const listRes = await fetch(listUrl, { next: { revalidate } });
    if (!listRes.ok) {
      console.error('TMDB listicle discover failed', listRes.status);
      return [];
    }

    const listData = await listRes.json();
    const baseMovies: any[] = (listData.results || []).slice(0, limit);

    const detailed = await Promise.all(
      baseMovies.map(async (movie): Promise<ListicleMovie | null> => {
        try {
          const detailUrl = `${TMDB_BASE_URL}/movie/${movie.id}?api_key=${TMDB_API_KEY}&language=en-US&append_to_response=credits,watch/providers`;
          const detailRes = await fetch(detailUrl, { next: { revalidate } });
          if (!detailRes.ok) return null;

          const detail = await detailRes.json();
          const director =
            (detail.credits?.crew || []).find((person: any) => person.job === 'Director')?.name || null;
          const cast: string[] = (detail.credits?.cast || [])
            .slice(0, 3)
            .map((person: any) => person.name)
            .filter(Boolean);

          return {
            id: detail.id,
            title: detail.title || movie.title || 'Untitled',
            year: Number((detail.release_date || movie.release_date || '').slice(0, 4)) || 2026,
            releaseDate: detail.release_date || movie.release_date || '',
            releaseLabel: formatReleaseDate(detail.release_date || movie.release_date),
            genres: (detail.genres || []).map((genre: any) => genre.name).slice(0, 3),
            cast,
            director,
            platform: resolvePlatform(detail['watch/providers']),
            synopsis:
              (detail.overview || '').trim() ||
              'Full synopsis coming soon. Open the movie page for the latest trailer and cast details.',
            posterUrl: detail.poster_path
              ? `https://image.tmdb.org/t/p/w342${detail.poster_path}`
              : null,
            rating: Math.round((detail.vote_average || 0) * 10) / 10,
          };
        } catch (error) {
          console.error('TMDB listicle detail failed', movie?.id, error);
          return null;
        }
      })
    );

    return detailed.filter((movie): movie is ListicleMovie => movie !== null);
  } catch (error) {
    console.error('Failed to build top movies 2026 listicle:', error);
    return [];
  }
}

export default async function TopMoviesToWatch2026Page() {
  const movies = await fetchTopMovies2026(10);

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Top Movies to Watch in 2026: 10 Must-See Films',
    description:
      'The top movies to watch in 2026, with release dates, genres, cast highlights and where to watch each new movie at the theater or on streaming.',
    url: PAGE_URL,
    mainEntityOfPage: PAGE_URL,
    datePublished: '2026-12-14',
    dateModified: '2026-12-14',
    inLanguage: 'en-US',
    author: { '@type': 'Organization', name: 'MovieVerse Pro', url: SITE_URL },
    publisher: {
      '@type': 'Organization',
      name: 'MovieVerse Pro',
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/og-default.svg`,
      },
    },
  };

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Top Movies to Watch in 2026',
    url: PAGE_URL,
    numberOfItems: movies.length,
    itemListElement: movies.map((movie, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: movie.title,
      url: `${SITE_URL}/movie/${movie.id}`,
    })),
  };

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 space-y-8">
      <JsonLd data={articleJsonLd} />
      {movies.length > 0 && <JsonLd data={itemListJsonLd} />}

      {/* Title + intro */}
      <header className="border-b border-white/10 pb-6">
        <p className="text-[11px] font-bold uppercase tracking-widest text-rose-400">
          MovieVerse Pro · 2026 guide
        </p>
        <h1 className="mt-2 text-2xl sm:text-4xl font-black text-white">
          Top Movies to Watch in 2026: 10 Must-See Films
        </h1>
        <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-300">
          Looking for the best entertainment this year? These are the{' '}
          <strong className="text-white">top movies to watch in 2026</strong>,
          ranked by current buzz, audience ratings and theatrical momentum. From
          superhero blockbusters to original science fiction, every entry on this
          list is a <strong className="text-white">new movie 2026</strong>{' '}
          audiences are talking about. We cover cast highlights, genres and where
          each film is playing, so you always know{' '}
          <strong className="text-white">what to watch</strong> next. Whether you
          want new movies 2026 at the theater or streaming at home, start here.
        </p>
      </header>

      {movies.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
          <h2 className="text-xl font-black text-white">List updating</h2>
          <p className="mt-2 text-sm text-slate-400">
            We could not load the 2026 rankings right now. Browse the live lists
            below in the meantime.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link
              href="/trending"
              className="rounded-full border border-white/15 px-4 py-2 text-xs font-bold text-white hover:border-rose-500/60"
            >
              Most popular movies
            </Link>
            <Link
              href="/top-imdb"
              className="rounded-full border border-white/15 px-4 py-2 text-xs font-bold text-white hover:border-rose-500/60"
            >
              Top IMDb movies
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Quick summary table for featured snippets */}
          <section aria-labelledby="quick-summary">
            <h2 id="quick-summary" className="text-xl sm:text-2xl font-black text-white">
              Quick summary table
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Compare the 10 top movies of 2026 at a glance — genre, release date
              and where to watch.
            </p>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-white/10">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <caption className="sr-only">
                  Top movies to watch in 2026 with genre, release date and platform
                </caption>
                <thead className="bg-white/[0.06] text-xs uppercase tracking-wider text-slate-300">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-bold">#</th>
                    <th scope="col" className="px-4 py-3 font-bold">Movie</th>
                    <th scope="col" className="px-4 py-3 font-bold">Genre</th>
                    <th scope="col" className="px-4 py-3 font-bold">Release date</th>
                    <th scope="col" className="px-4 py-3 font-bold">Platform</th>
                  </tr>
                </thead>
                <tbody>
                  {movies.map((movie, index) => (
                    <tr key={movie.id} className="border-t border-white/10 align-top">
                      <td className="px-4 py-3 text-slate-500">{index + 1}</td>
                      <td className="px-4 py-3 font-semibold text-white">
                        <Link href={`/movie/${movie.id}`} className="hover:text-brand-300">
                          {movie.title}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-slate-300">
                        {movie.genres.slice(0, 2).join(', ') || 'Drama'}
                      </td>
                      <td className="px-4 py-3 text-slate-300">{movie.releaseLabel}</td>
                      <td className="px-4 py-3 text-slate-300">{movie.platform}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Movie sections */}
          {movies.map((movie, index) => (
            <section
              key={movie.id}
              aria-labelledby={`movie-${movie.id}`}
              className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="rounded-md bg-gradient-to-r from-rose-600 to-pink-600 px-2 py-0.5 text-xs font-black text-white">
                  #{index + 1}
                </span>
                <h2 id={`movie-${movie.id}`} className="text-xl sm:text-2xl font-black text-white">
                  {movie.title}{' '}
                  <span className="font-bold text-slate-400">({movie.year})</span>
                </h2>
                {movie.rating > 0 && (
                  <span className="text-sm font-bold text-amber-400">★ {movie.rating.toFixed(1)}/10</span>
                )}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Release date
                  </h3>
                  <p className="mt-1 text-sm text-slate-200">{movie.releaseLabel}</p>
                </div>
                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Genre
                  </h3>
                  <p className="mt-1 text-sm text-slate-200">
                    {movie.genres.join(', ') || 'Drama'}
                  </p>
                </div>
                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Cast highlights
                  </h3>
                  <p className="mt-1 text-sm text-slate-200">
                    {movie.cast.length > 0 ? movie.cast.join(', ') : 'Cast to be announced'}
                    {movie.director ? (
                      <span className="block text-xs text-slate-400">
                        Directed by {movie.director}
                      </span>
                    ) : null}
                  </p>
                </div>
                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Where to watch
                  </h3>
                  <p className="mt-1 text-sm text-slate-200">{movie.platform}</p>
                </div>
              </div>

              <h3 className="mt-5 text-sm font-bold text-white">Spoiler-free synopsis</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{movie.synopsis}</p>

              <p className="mt-4 text-xs font-bold">
                <Link
                  href={`/movie/${movie.id}`}
                  className="text-brand-300 underline decoration-brand-500/40 underline-offset-4 hover:text-white"
                >
                  See the full {movie.title} page — trailer, cast & streaming options →
                </Link>
              </p>
            </section>
          ))}
        </>
      )}

      {/* Conclusion */}
      <section aria-labelledby="conclusion" className="border-t border-white/10 pt-6">
        <h2 id="conclusion" className="text-xl sm:text-2xl font-black text-white">
          What to watch next
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          That wraps our pick of the top movies to watch in 2026. If you are still
          deciding what to watch, open any title above for the trailer, full cast
          and legal streaming options in your country. New movies 2026 keep
          arriving every month, so bookmark this page — the ranking refreshes as
          fresh releases climb the charts.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <Link
            href="/collections"
            className="rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-brand-400/50"
          >
            <span className="block text-sm font-bold text-white">Browse movies by genre</span>
            <span className="mt-1 block text-xs text-slate-400">
              Action, comedy, horror, romance and more curated collections.
            </span>
          </Link>
          <Link
            href="/trending"
            className="rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-brand-400/50"
          >
            <span className="block text-sm font-bold text-white">Top box office & trending movies</span>
            <span className="mt-1 block text-xs text-slate-400">
              See what is selling tickets right now, updated daily.
            </span>
          </Link>
          <Link
            href="/top-imdb"
            className="rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-brand-400/50"
          >
            <span className="block text-sm font-bold text-white">Highest rated movies (Top IMDb)</span>
            <span className="mt-1 block text-xs text-slate-400">
              The best audience-rated films of all time, ranked.
            </span>
          </Link>
          <Link
            href="/upcoming-2027"
            className="rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-brand-400/50"
          >
            <span className="block text-sm font-bold text-white">Upcoming movies 2027</span>
            <span className="mt-1 block text-xs text-slate-400">
              Release dates and early details for next year's biggest films.
            </span>
          </Link>
          <Link
            href="/where-to-watch"
            className="rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-brand-400/50"
          >
            <span className="block text-sm font-bold text-white">Where to watch by country</span>
            <span className="mt-1 block text-xs text-slate-400">
              Streaming, rent and buy options for the USA, UK, India and Bangladesh.
            </span>
          </Link>
          <Link
            href="/tv"
            className="rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-brand-400/50"
          >
            <span className="block text-sm font-bold text-white">Popular TV shows 2026</span>
            <span className="mt-1 block text-xs text-slate-400">
              Prefer a series? Browse the most-watched shows right now.
            </span>
          </Link>
        </div>
      </section>
    </article>
  );
}
