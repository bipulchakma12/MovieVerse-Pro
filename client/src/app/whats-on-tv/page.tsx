import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { buildFaqJsonLd, type FaqItem } from '@/utils/programmaticSeo';
import { TMDB_API_KEY, TMDB_BASE_URL } from '@/utils/tmdbClient';

/** Refresh rankings and release lists every six hours. */
export const revalidate = 21600;

const SITE_URL = 'https://www.movieversepro.xyz';
const PAGE_PATH = '/whats-on-tv';
const PAGE_URL = `${SITE_URL}${PAGE_PATH}`;
const REGION = 'US';
const YEAR = 2026;
const REVALIDATE_SECONDS = 21600;

const PAGE_TITLE = "What's on TV & Streaming: New Releases & TV Guide";
const PAGE_DESCRIPTION =
  "See what's on TV and streaming this week: new releases, popular shows and upcoming premieres on Netflix, Prime Video, Disney+ and Max. Updated daily.";

interface PlatformConfig {
  id: string;
  name: string;
}

/** Subscription platforms tracked for the US catalogue. */
const PLATFORMS: PlatformConfig[] = [
  { id: '8', name: 'Netflix' },
  { id: '9', name: 'Prime Video' },
  { id: '337', name: 'Disney+' },
  { id: '1899', name: 'Max' },
  { id: '15', name: 'Hulu' },
];

/** TMDB genre ids → display names (movies and TV). */
const GENRE_NAMES: Record<number, string> = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Sci-Fi',
  10770: 'TV Movie',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
  10759: 'Action & Adventure',
  10762: 'Kids',
  10763: 'News',
  10764: 'Reality',
  10765: 'Sci-Fi & Fantasy',
  10766: 'Soap',
  10767: 'Talk',
  10768: 'War & Politics',
};

interface StreamRow {
  id: number;
  mediaType: 'movie' | 'tv';
  title: string;
  genres: string[];
  platform: string;
  releaseDate: string;
  rating: number;
  voteCount: number;
  popularity: number;
}

/** Fetch a TMDB endpoint with ISR caching and a hard timeout. */
async function tmdb(path: string): Promise<any | null> {
  try {
    const res = await fetch(`${TMDB_BASE_URL}${path}`, {
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error('TMDB whats-on-tv request failed', res.status, path.split('?')[0]);
      return null;
    }
    return await res.json();
  } catch (error) {
    console.error('TMDB whats-on-tv request error', error);
    return null;
  }
}

function discoverPath(
  kind: 'movie' | 'tv',
  params: Record<string, string>
): string {
  const query = new URLSearchParams({
    api_key: TMDB_API_KEY,
    language: 'en-US',
    page: '1',
    ...params,
  });
  return `/discover/${kind}?${query.toString()}`;
}

function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

function formatReleaseDate(iso: string): string {
  if (!iso) return 'TBA';
  const parsed = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}

function toRow(
  item: any,
  mediaType: 'movie' | 'tv',
  platform: string
): StreamRow | null {
  if (!item?.id) return null;
  const title = mediaType === 'movie' ? item.title : item.name;
  const releaseDate =
    mediaType === 'movie' ? item.release_date : item.first_air_date;
  if (!title || !releaseDate) return null;

  const genreIds: number[] = Array.isArray(item.genre_ids)
    ? item.genre_ids
    : Array.isArray(item.genres)
      ? item.genres.map((genre: any) => genre?.id).filter(Boolean)
      : [];

  return {
    id: item.id,
    mediaType,
    title,
    genres: genreIds.map((id) => GENRE_NAMES[id]).filter(Boolean).slice(0, 2),
    platform,
    releaseDate,
    rating: Math.round((Number(item.vote_average) || 0) * 10) / 10,
    voteCount: Number(item.vote_count) || 0,
    popularity: Number(item.popularity) || 0,
  };
}

function dedupe(rows: Array<StreamRow | null>): StreamRow[] {
  const seen = new Set<string>();
  const output: StreamRow[] = [];
  for (const row of rows) {
    if (!row) continue;
    const key = `${row.mediaType}-${row.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    output.push(row);
  }
  return output;
}

/** Movies newly included with a US subscription in the last three weeks. */
async function fetchNewReleases(): Promise<StreamRow[]> {
  const today = new Date();
  const from = addDays(today, -21);

  const batches = await Promise.all(
    PLATFORMS.map(async (platform) => {
      const data = await tmdb(
        discoverPath('movie', {
          watch_region: REGION,
          with_watch_providers: platform.id,
          with_watch_monetization_types: 'flatrate',
          'primary_release_date.gte': isoDate(from),
          'primary_release_date.lte': isoDate(today),
          sort_by: 'popularity.desc',
          'vote_count.gte': '10',
        })
      );
      return (data?.results || []).map((item: any) =>
        toRow(item, 'movie', platform.name)
      );
    })
  );

  return dedupe(batches.flat())
    .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate) || b.popularity - a.popularity)
    .slice(0, 10);
}

/** Most-watched series currently streaming in the US. */
async function fetchPopularShows(): Promise<StreamRow[]> {
  const batches = await Promise.all(
    PLATFORMS.map(async (platform) => {
      const data = await tmdb(
        discoverPath('tv', {
          watch_region: REGION,
          with_watch_providers: platform.id,
          with_watch_monetization_types: 'flatrate',
          'first_air_date.gte': '2023-01-01',
          sort_by: 'popularity.desc',
          'vote_count.gte': '100',
        })
      );
      return (data?.results || []).map((item: any) =>
        toRow(item, 'tv', platform.name)
      );
    })
  );

  return dedupe(batches.flat())
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 10);
}

/** Films with confirmed cinema dates in the next four months. */
async function fetchUpcomingPremieres(): Promise<StreamRow[]> {
  const today = new Date();
  const from = addDays(today, 1);
  const to = addDays(today, 120);

  const data = await tmdb(
    discoverPath('movie', {
      'primary_release_date.gte': isoDate(from),
      'primary_release_date.lte': isoDate(to),
      sort_by: 'popularity.desc',
    })
  );

  return dedupe(
    (data?.results || []).map((item: any) =>
      toRow(item, 'movie', 'Theaters · streaming TBA')
    )
  )
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 10);
}

/** Highest-rated 2026 films included with Netflix US. */
async function fetchBestNetflixMovies(): Promise<StreamRow[]> {
  const data = await tmdb(
    discoverPath('movie', {
      watch_region: REGION,
      with_watch_providers: '8',
      primary_release_year: String(YEAR),
      sort_by: 'vote_average.desc',
      'vote_count.gte': '200',
    })
  );

  return dedupe(
    (data?.results || []).map((item: any) => toRow(item, 'movie', 'Netflix'))
  )
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 10);
}

const FAQS: FaqItem[] = [
  {
    q: "How can I find out what's new on Netflix this week?",
    a: 'The New Releases on Streaming This Week table above lists titles just added to Netflix, Prime Video, Disney+, Max and Hulu in the USA. It refreshes every six hours, so bookmark this page and check back before movie night.',
  },
  {
    q: 'What is the difference between a streaming release and a theatrical release?',
    a: 'A theatrical release is when a film opens in cinemas. A streaming release is when it becomes available on a subscription platform such as Netflix or Max, which usually happens weeks or months after the cinema run.',
  },
  {
    q: 'Which streaming platform has the best new TV shows in 2026?',
    a: 'There is no single winner: Netflix leads on global originals, Max on prestige drama, Disney+ on franchise series and Prime Video on broad genre coverage. The Most Popular TV Shows table shows which platform currently holds each hit.',
  },
  {
    q: "How often is this What's on TV and streaming guide updated?",
    a: 'Every six hours. New releases, rankings and audience ratings refresh automatically from TMDB availability data, so the tables reflect the current US streaming catalogue rather than a static list.',
  },
];

function ratingLabel(row: StreamRow): string {
  if (row.rating <= 0) return '—';
  return `★ ${row.rating.toFixed(1)}`;
}

function ComparisonTable({
  rows,
  caption,
  emptyMessage,
}: {
  rows: StreamRow[];
  caption: string;
  emptyMessage: string;
}) {
  if (rows.length === 0) {
    return (
      <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-sm text-slate-400">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="mt-4 overflow-x-auto rounded-2xl border border-white/10">
      <table className="w-full min-w-[720px] border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-white/[0.06] text-[11px] uppercase tracking-wider text-slate-300">
          <tr>
            <th scope="col" className="px-4 py-3 font-bold">Title</th>
            <th scope="col" className="px-4 py-3 font-bold">Genre</th>
            <th scope="col" className="px-4 py-3 font-bold">Platform</th>
            <th scope="col" className="px-4 py-3 font-bold">Release date</th>
            <th scope="col" className="px-4 py-3 font-bold">Rating</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={`${row.mediaType}-${row.id}`} className="border-t border-white/10 align-top">
              <td className="px-4 py-3">
                <Link
                  href={`/${row.mediaType}/${row.id}`}
                  className="font-semibold text-white hover:text-brand-300"
                >
                  {row.title}
                </Link>
                <span className="ml-2 rounded-full border border-white/10 bg-white/[0.04] px-1.5 py-0.5 align-middle text-[10px] font-bold uppercase text-slate-400">
                  {row.mediaType === 'tv' ? 'TV' : 'Film'}
                </span>
              </td>
              <td className="px-4 py-3 text-slate-300">
                {row.genres.length > 0 ? row.genres.join(', ') : '—'}
              </td>
              <td className="px-4 py-3 text-slate-300">{row.platform}</td>
              <td className="px-4 py-3 text-slate-300">
                {formatReleaseDate(row.releaseDate)}
              </td>
              <td className="px-4 py-3 font-semibold text-amber-400">
                {ratingLabel(row)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function itemListJsonLd(name: string, rows: StreamRow[]) {
  return {
    '@type': 'ItemList',
    name,
    numberOfItems: rows.length,
    itemListElement: rows.map((row, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: row.title,
      url: `${SITE_URL}/${row.mediaType}/${row.id}`,
    })),
  };
}

export default async function WhatsOnTvPage() {
  const [newReleases, popularShows, upcomingPremieres, bestNetflix] =
    await Promise.all([
      fetchNewReleases(),
      fetchPopularShows(),
      fetchUpcomingPremieres(),
      fetchBestNetflixMovies(),
    ]);

  const collectionJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    isPartOf: { '@type': 'WebSite', name: 'MovieVerse Pro', url: `${SITE_URL}/` },
    mainEntity: [
      itemListJsonLd('New Releases on Streaming This Week', newReleases),
      itemListJsonLd('Most Popular TV Shows Streaming Now', popularShows),
      itemListJsonLd('Upcoming Streaming Premieres', upcomingPremieres),
      itemListJsonLd(`Best Movies on Netflix in ${YEAR}`, bestNetflix),
    ],
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      {
        '@type': 'ListItem',
        position: 2,
        name: "What's on TV & Streaming",
        item: PAGE_URL,
      },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-3 pb-16 pt-24 sm:px-6 lg:px-8">
      <JsonLd data={collectionJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={buildFaqJsonLd(FAQS)} />

      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] text-slate-400 sm:text-xs">
        <Link href="/" className="hover:text-brand-400">Home</Link>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-slate-200">What&apos;s on TV &amp; Streaming</span>
      </nav>

      <header className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#1a1b24] via-[#14151c] to-[#0b0c10] p-6 shadow-2xl sm:p-10">
        <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-brand-600/20 blur-3xl" />
        <div className="relative z-10 max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-300">
            US streaming catalogue · Updated every 6 hours
          </span>
          <h1 className="text-2xl font-black leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
            What&apos;s on TV &amp; Streaming: New Releases, Popular Shows &amp; Premieres
          </h1>
          <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
            Wondering what&apos;s on TV and streaming tonight? This guide tracks new
            releases across Netflix, Prime Video, Disney+, Max and Hulu, so you can
            see what arrived without opening five apps. We refresh the lists every few
            hours using live TMDB availability data for the USA, then rank titles by
            popularity and audience rating. Scroll for this week&apos;s new releases,
            the most popular shows streaming now, upcoming premieres and the best
            movies on Netflix in {YEAR}.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href="/movie-picker"
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-4 py-2 text-xs font-bold text-white transition-all hover:scale-105 hover:bg-brand-700"
            >
              What should I watch?
            </Link>
            <Link
              href="/where-to-watch"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-bold text-white transition-all hover:bg-white/20"
            >
              Check another country
            </Link>
          </div>
        </div>
      </header>

      {/* H2 1 — New releases */}
      <section aria-labelledby="new-releases" className="space-y-2">
        <h2 id="new-releases" className="text-xl font-black text-white sm:text-2xl">
          New Releases on Streaming This Week
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-400">
          Fresh on Netflix, Prime Video, Disney+, Max and Hulu within the last three
          weeks. Titles are ordered by release date, then by current popularity, so the
          newest arrivals sit at the top.
        </p>
        <ComparisonTable
          rows={newReleases}
          caption="New movies released on US streaming platforms this week, with genre, platform, release date and rating"
          emptyMessage="No new streaming releases were returned this week. The list refreshes every six hours — check back shortly."
        />
      </section>

      {/* H2 2 — Popular TV */}
      <section aria-labelledby="popular-shows" className="space-y-2">
        <h2 id="popular-shows" className="text-xl font-black text-white sm:text-2xl">
          Most Popular TV Shows Streaming Now
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-400">
          The most-watched series streaming in the USA right now, ranked by TMDB
          popularity with a minimum vote count so one-off titles do not crowd the table.
        </p>
        <ComparisonTable
          rows={popularShows}
          caption="Most popular TV shows streaming in the USA right now, with genre, platform, release date and rating"
          emptyMessage="Popular TV data is temporarily unavailable. Browse the full TV catalogue in the meantime."
        />
      </section>

      {/* H2 3 — Upcoming premieres */}
      <section aria-labelledby="upcoming-premieres" className="space-y-2">
        <h2 id="upcoming-premieres" className="text-xl font-black text-white sm:text-2xl">
          Upcoming Streaming Premieres
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-400">
          Films with confirmed release dates in the next four months. Streaming
          platforms are usually announced closer to launch, so treat the platform
          column as provisional until a digital date is confirmed.
        </p>
        <ComparisonTable
          rows={upcomingPremieres}
          caption="Upcoming movie premieres with genre, release date and expected platform"
          emptyMessage="No upcoming release dates are listed right now. See the upcoming movies hub for the latest schedule."
        />
      </section>

      {/* H2 4 — Platform keyword section */}
      <section aria-labelledby="best-netflix" className="space-y-2">
        <h2 id="best-netflix" className="text-xl font-black text-white sm:text-2xl">
          Best Movies on Netflix in {YEAR}
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-400">
          The highest-rated {YEAR} films included with a Netflix US subscription, based
          on audience scores with at least 200 votes. Open any title for its cast,
          trailer and full streaming options.
        </p>
        <ComparisonTable
          rows={bestNetflix}
          caption={`Best movies on Netflix in ${YEAR} with genre, platform, release date and rating`}
          emptyMessage="Netflix rankings are temporarily unavailable. Browse the most popular movies for now."
        />
      </section>

      {/* Internal links */}
      <section aria-labelledby="keep-exploring" className="space-y-3">
        <h2 id="keep-exploring" className="text-lg font-bold text-white sm:text-2xl">
          Keep exploring
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              href: '/trending',
              title: 'Most popular movies',
              copy: 'What everyone is watching this week, ranked by buzz.',
            },
            {
              href: '/tv',
              title: 'Popular TV shows 2026',
              copy: 'Browse trending series, cast and where to stream.',
            },
            {
              href: '/top-imdb',
              title: 'Top IMDb movies',
              copy: 'The highest-rated films of all time, ranked.',
            },
            {
              href: '/movie-picker',
              title: 'What should I watch?',
              copy: 'Filter by mood, genre and platform in seconds.',
            },
            {
              href: '/where-to-watch',
              title: 'Where to watch by country',
              copy: 'USA, UK, India and Bangladesh streaming guides.',
            },
            {
              href: '/top-movies-to-watch-2026',
              title: 'Top movies to watch in 2026',
              copy: 'A ranked listicle of the year’s must-see films.',
            },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-brand-400/50"
            >
              <span className="block text-sm font-bold text-white">{item.title}</span>
              <span className="mt-1 block text-xs text-slate-400">{item.copy}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* H2 5 — FAQ */}
      <section aria-labelledby="streaming-faq" className="space-y-3">
        <h2 id="streaming-faq" className="text-lg font-bold text-white sm:text-2xl">
          What&apos;s on TV &amp; streaming — FAQ
        </h2>
        <div className="divide-y divide-white/5 overflow-hidden rounded-2xl border border-white/10 bg-[#14151c]">
          {FAQS.map((faq) => (
            <details key={faq.q} className="group p-4 sm:p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-white">
                {faq.q}
                <span className="text-brand-400 transition-transform group-open:rotate-90">›</span>
              </summary>
              <p className="pt-2.5 text-xs leading-relaxed text-slate-400 sm:text-sm">
                {faq.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      <p className="text-[11px] leading-relaxed text-slate-500">
        Streaming availability data by TMDB and JustWatch. Catalogues differ by region
        and change without notice — verify the current price and availability on the
        provider before subscribing.
      </p>
    </div>
  );
}
