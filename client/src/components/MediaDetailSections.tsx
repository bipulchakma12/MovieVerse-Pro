import Link from 'next/link';
import { Star } from 'lucide-react';
import {
  WATCH_REGION_CODES,
  WATCH_REGION_LABELS,
  canonicalProviderName,
  summarizeProviders,
  type RegionProviders,
  type WatchProvidersByRegion,
  type WatchRegionCode,
} from '@/utils/providerNames';

export interface DetailCastMember {
  name: string;
  character?: string | null;
  profileUrl?: string | null;
}

export interface SimilarTitle {
  id: number;
  title: string;
  posterUrl: string;
  year: number | null;
  rating: number;
  mediaType: 'movie' | 'tv';
}

interface MediaDetailSectionsProps {
  mediaType: 'movie' | 'tv';
  title: string;
  year: number | string;
  providers?: WatchProvidersByRegion | null;
  cast?: DetailCastMember[];
  director?: string | null;
  trailerUrl?: string | null;
  hasOfficialTrailer?: boolean;
  similar?: SimilarTitle[];
}

const REGION_SLUG: Record<WatchRegionCode, string> = {
  US: 'usa',
  GB: 'uk',
  IN: 'india',
  BD: 'bangladesh',
};

const MEDIA_WORD = { movie: 'movie', tv: 'series' } as const;

/** Bucket order used inside each country card. */
const REGION_GROUPS: Array<{ key: keyof RegionProviders; label: string }> = [
  { key: 'flatrate', label: 'Stream' },
  { key: 'free', label: 'Free' },
  { key: 'ads', label: 'Free with ads' },
  { key: 'rent', label: 'Rent' },
  { key: 'buy', label: 'Buy' },
];

function regionHasProviders(region: RegionProviders | undefined): boolean {
  if (!region) return false;
  return REGION_GROUPS.some(({ key }) => Array.isArray(region[key]) && (region[key] as string[]).length > 0);
}

/**
 * Shared H2 section template for movie and TV detail pages.
 *
 * Targets "[title] where to watch" / "is [title] on Netflix", "[title] cast",
 * "[title] trailer" and "[title] similar movies" queries with visible,
 * server-rendered content (never hidden behind tabs) plus internal links.
 */
export function MediaDetailSections({
  mediaType,
  title,
  year,
  providers,
  cast = [],
  director,
  trailerUrl,
  hasOfficialTrailer = false,
  similar = [],
}: MediaDetailSectionsProps) {
  const summary = summarizeProviders(providers);
  const hasProviders = summary.hasProviderData;
  const netflixRegions = summary.netflixRegions.map((code) => WATCH_REGION_LABELS[code]);
  const otherPlatforms = summary.platforms.filter((name) => name !== 'Netflix');
  const kind = MEDIA_WORD[mediaType];
  const detailWord = mediaType === 'tv' ? 'show' : 'movie';

  const netflixAnswer = netflixRegions.length > 0
    ? `Yes — ${title} is available on Netflix in ${netflixRegions.join(', ')}.`
    : hasProviders
      ? `No — ${title} is not on Netflix in the USA, UK, India or Bangladesh right now.`
      : `${title} is not confirmed on Netflix yet.`;

  return (
    <>
      {/* ------------------------------------------------------------------ */}
      {/* H2: Where to Watch / Streaming Guide                                */}
      {/* ------------------------------------------------------------------ */}
      <section
        aria-labelledby="where-to-watch-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <h2
          id="where-to-watch-heading"
          className="text-xl sm:text-2xl font-black text-white"
        >
          Where to Watch {title} ({year}) Online
        </h2>

        <p className="mt-3 max-w-3xl text-sm sm:text-base leading-relaxed text-slate-300">
          <strong className="text-white">Is {title} on Netflix?</strong> {netflixAnswer}{' '}
          {otherPlatforms.length > 0 ? (
            <>
              Other official options include{' '}
              <strong className="text-white">{otherPlatforms.slice(0, 4).join(', ')}</strong>.{' '}
            </>
          ) : null}
          Availability below is tracked for the USA, UK, India and Bangladesh and can differ
          by region.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {WATCH_REGION_CODES.map((code) => {
            const region = providers?.[code];
            const label = WATCH_REGION_LABELS[code];
            const hasAny = regionHasProviders(region);
            return (
              <div
                key={code}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-white">{label}</h3>
                  <Link
                    href={`/where-to-watch/${REGION_SLUG[code]}`}
                    className="text-[11px] font-bold text-brand-300 underline decoration-brand-500/40 underline-offset-4 hover:text-white"
                  >
                    {label} guide
                  </Link>
                </div>

                {hasAny ? (
                  <dl className="mt-3 space-y-2">
                    {REGION_GROUPS.map(({ key, label: groupLabel }) => {
                      const names = (region?.[key] as string[] | undefined) || [];
                      if (names.length === 0) return null;
                      return (
                        <div key={key}>
                          <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            {groupLabel}
                          </dt>
                          <dd className="mt-0.5 text-xs font-semibold text-slate-200">
                            {names.map(canonicalProviderName).join(', ')}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                ) : (
                  <p className="mt-3 text-xs leading-relaxed text-slate-400">
                    No official {kind} provider tracked for {label} yet. Digital availability is
                    usually announced closer to release.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* H2: Cast                                                            */}
      {/* ------------------------------------------------------------------ */}
      <section
        aria-labelledby="cast-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <h2 id="cast-heading" className="text-xl sm:text-2xl font-black text-white">
          {title} Cast &amp; Crew
        </h2>
        {director ? (
          <p className="mt-2 text-sm text-slate-400">
            Directed by <span className="font-semibold text-slate-200">{director}</span>
          </p>
        ) : null}

        {cast.length > 0 ? (
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {cast.slice(0, 10).map((member) => (
              <li
                key={`${member.name}-${member.character || ''}`}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-3"
              >
                <div className="flex items-center gap-3">
                  {member.profileUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={member.profileUrl}
                      alt={member.name}
                      width={48}
                      height={48}
                      loading="lazy"
                      className="h-12 w-12 flex-shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-white/10 text-sm font-black text-slate-200"
                    >
                      {member.name.slice(0, 1)}
                    </span>
                  )}
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-white">{member.name}</h3>
                    {member.character ? (
                      <p className="truncate text-xs text-slate-400">{member.character}</p>
                    ) : null}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-slate-400">
            Full cast information for {title} is not available yet.
          </p>
        )}
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* H2: Official Trailer                                                */}
      {/* ------------------------------------------------------------------ */}
      <section
        aria-labelledby="trailer-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <h2 id="trailer-heading" className="text-xl sm:text-2xl font-black text-white">
          {title} ({year}) Official Trailer
        </h2>
        {trailerUrl && hasOfficialTrailer ? (
          <div className="mt-4 max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-black">
            <div className="relative aspect-video">
              <iframe
                src={trailerUrl}
                title={`${title} (${year}) official trailer`}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 h-full w-full"
              />
            </div>
          </div>
        ) : (
          <div className="mt-4 max-w-3xl rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-sm leading-relaxed text-slate-300">
              No official trailer for {title} is attached yet. Open the title on{' '}
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                  `${title} ${year} official trailer`
                )}`}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="font-semibold text-brand-300 underline decoration-brand-500/40 underline-offset-4 hover:text-white"
              >
                YouTube
              </a>{' '}
              to watch the latest trailer and clips.
            </p>
          </div>
        )}
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* H2: Similar Movies / More Like This                                 */}
      {/* ------------------------------------------------------------------ */}
      {similar.length > 0 ? (
        <section
          aria-labelledby="similar-heading"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <h2 id="similar-heading" className="text-xl sm:text-2xl font-black text-white">
            {mediaType === 'tv' ? 'Shows Like' : 'Movies Like'} {title}
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            More {kind}s you can watch next, ranked by audience rating.
          </p>
          <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
            {similar.slice(0, 8).map((item) => (
              <li key={`${item.mediaType}-${item.id}`}>
                <Link
                  href={`/${item.mediaType}/${item.id}`}
                  title={`${item.title} (${item.year || year})`}
                  className="group block overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] transition-colors hover:border-brand-400/50"
                >
                  <div className="relative aspect-[2/3] overflow-hidden bg-slate-900">
                    {item.posterUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.posterUrl}
                        alt={`${item.title} poster`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center p-3 text-center text-xs font-bold text-slate-400">
                        {item.title}
                      </div>
                    )}
                    {item.rating > 0 ? (
                      <span className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-black/80 px-2 py-0.5 text-[10px] font-black text-amber-400">
                        <Star className="h-3 w-3 fill-current" />
                        {item.rating.toFixed(1)}
                      </span>
                    ) : null}
                  </div>
                  <div className="p-2.5">
                    <h3 className="line-clamp-2 text-xs font-bold text-white group-hover:text-brand-300">
                      {item.title}
                    </h3>
                    {item.year ? (
                      <p className="mt-1 text-[11px] text-slate-400">{item.year}</p>
                    ) : null}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}

export default MediaDetailSections;
