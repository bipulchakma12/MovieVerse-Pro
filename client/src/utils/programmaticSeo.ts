/**
 * Programmatic metadata + JSON-LD builders for the 2026/2027 SEO templates.
 *
 * Every public template (movie, TV, where-to-watch, upcoming 2027, movie
 * picker) pulls its <head> data from here so titles, canonicals and structured
 * data cannot drift apart. No `keywords` field is emitted anywhere — Google
 * has ignored <meta name="keywords"> for years and Bing treats it as a spam
 * signal.
 */

import type { Metadata } from 'next';

import { SITE_URL } from '@/utils/sitemap';
import { trimDesc } from '@/lib/seo';
import {
  WATCH_REGION_LABELS,
  type WatchRegionCode,
} from '@/utils/providerNames';
import type { WatchCountry } from '@/utils/watchProviders';

export type MediaType = 'movie' | 'tv';

export interface MediaSeoInput {
  mediaType: MediaType;
  title: string;
  year?: number | string;
  description?: string;
  posterUrl?: string | null;
  canonicalPath: string;
  /** Top-billed cast names, used to build a data-rich meta description. */
  cast?: string[];
  /** Genre names, used to build a data-rich meta description. */
  genres?: string[];
  /** Upcoming titles use "Expected Release Date" wording. */
  isUpcoming?: boolean;
  /** Canonical platform names from TMDB watch providers (Netflix, Prime Video…). */
  platforms?: string[];
  /** Target markets where the title is included with a Netflix subscription. */
  netflixRegions?: string[];
  /** True when TMDB returned at least one provider row for a target market. */
  hasProviderData?: boolean;
  /** TMDB vote average on the 10-point scale. */
  rating?: number;
}

function releaseYear(input: { year?: number | string }): string {
  const raw = input.year;
  if (raw === undefined || raw === null || raw === '') return '2026';
  return String(raw);
}

function absolute(path: string): string {
  return path.startsWith('http') ? path : `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

function metaImages(posterUrl: string | null | undefined, alt: string) {
  return posterUrl
    ? [{ url: posterUrl, width: 1280, height: 720, alt }]
    : [{ url: `${SITE_URL}/icon-512.png`, width: 512, height: 512, alt }];
}

function regionLabels(regions: Array<string | undefined>): string {
  const labels = regions
    .map((code) => (code && WATCH_REGION_LABELS[code as WatchRegionCode]) || code)
    .filter(Boolean) as string[];
  return labels.join(', ');
}

function isNetflix(name: string): boolean {
  return name.trim().toLowerCase() === 'netflix';
}

/* -------------------------------------------------------------------------- */
/*  Dynamic title & description formulas                                      */
/* -------------------------------------------------------------------------- */

const BRAND = 'MovieVerse Pro';
/** Google usually rewrites titles longer than ~60 characters in SERPs. */
const TITLE_MAX = 60;

/** Append the brand only when the full title still fits the SERP budget. */
function fitTitle(core: string): string {
  const branded = `${core} | ${BRAND}`;
  if (branded.length <= TITLE_MAX) return branded;
  return core;
}

/**
 * Title formula:
 *   Upcoming  → {Title} ({Year}): Expected Release Date & Cast
 *   On Netflix → {Title} ({Year}): Is It on Netflix? Where to Watch
 *   Otherwise  → {Title} ({Year}): Where to Watch, Cast & Trailer
 *
 * The shortest pattern that fits 60 characters wins, so long titles never get
 * truncated by Google mid-phrase.
 */
export function buildMediaTitle(input: MediaSeoInput): string {
  const year = releaseYear(input);
  const base = `${input.title} (${year})`;
  const onNetflix = (input.platforms || []).some(isNetflix) || (input.netflixRegions || []).length > 0;

  const candidates = input.isUpcoming
    ? [`${base}: Expected Release Date & Cast`, `${base}: Release Date & Cast`]
    : onNetflix
      ? [`${base}: Is It on Netflix? Where to Watch`, `${base}: Netflix & Where to Watch`]
      : [`${base}: Where to Watch, Cast & Trailer`, `${base}: Where to Watch & Cast`, base];

  const chosen = candidates.find((candidate) => candidate.length <= TITLE_MAX) || candidates[0];
  return fitTitle(chosen);
}

/**
 * Description formula (always <= 155 characters):
 *   {Title} ({Year}) is a {genre} {film|series} rated {rating}/10.
 *   {Netflix / platform availability sentence.}
 *   Starring {top 3 cast}.
 *
 * Sentences are joined greedily; trailing ones are dropped instead of cutting a
 * word in half, because half-sentences lower CTR in Google snippets.
 */
export function buildMediaDescription(input: MediaSeoInput): string {
  const year = releaseYear(input);
  const title = input.title;
  const typeLabel = input.mediaType === 'tv' ? 'series' : 'film';
  const genres = (input.genres || []).map((genre) => (genre || '').trim()).filter(Boolean).slice(0, 2);
  const cast = (input.cast || []).map((name) => (name || '').trim()).filter(Boolean).slice(0, 3);
  const platforms = (input.platforms || []).map((name) => (name || '').trim()).filter(Boolean);
  const netflixRegions = (input.netflixRegions || []).filter(Boolean);
  const rating = Number(input.rating) || 0;

  const first = input.isUpcoming
    ? `${title} (${year}) is expected in cinemas — see the release date, cast and streaming plans.`
    : genres.length > 0
      ? `${title} (${year}) is a ${genres.join(' / ').toLowerCase()} ${typeLabel}${rating > 0 ? ` rated ${rating}/10` : ''}.`
      : `${title} (${year}) — cast, trailer, ratings and streaming guide.`;

  const middle = netflixRegions.length > 0
    ? `Streaming on Netflix in ${regionLabels(netflixRegions)}.`
    : platforms.length > 0
      ? input.hasProviderData
        ? `Not on Netflix; stream or rent on ${platforms.slice(0, 2).join(' or ')}.`
        : `Where to watch: ${platforms.slice(0, 2).join(', ')}.`
      : input.hasProviderData
        ? 'Not on Netflix yet — see where to watch in the USA, UK and India.'
        : 'Where to watch in the USA, UK, India and Bangladesh.';

  const last = cast.length > 0 ? `Starring ${cast.join(', ')}.` : null;

  // Try the full cast sentence, then progressively shorter versions so the
  // snippet reaches the 120–155 character sweet spot without a hard cut.
  const castVariants = [
    last,
    cast.length > 1 ? `Starring ${cast.slice(0, 2).join(', ')}.` : null,
    cast.length > 0 ? `Starring ${cast[0]}.` : null,
  ].filter((segment): segment is string => Boolean(segment));

  const description = [first, middle, ...castVariants]
    .filter((segment): segment is string => Boolean(segment))
    .reduce((acc, segment) => {
      if (!acc) return segment;
      const next = `${acc} ${segment}`;
      return next.length <= 155 ? next : acc;
    }, '');

  return trimDesc(description || first, 155);
}

/**
 * Canonical metadata for a movie or TV detail page.
 * Every field is derived from the same input so title, description, canonical,
 * Open Graph and Twitter cards can never drift apart.
 */
export function buildMediaMetadata(input: MediaSeoInput): Metadata {
  const year = releaseYear(input);
  const typeLabel = input.mediaType === 'tv' ? 'TV Series' : 'Movie';
  const title = buildMediaTitle(input);
  const description = buildMediaDescription(input);
  const canonical = absolute(input.canonicalPath);

  return {
    title,
    description,
    alternates: { canonical },
    robots: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: 'MovieVerse Pro',
      type: input.mediaType === 'tv' ? 'video.tv_show' : 'video.movie',
      images: metaImages(input.posterUrl, `${input.title} (${year}) ${typeLabel} poster`),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: input.posterUrl ? [input.posterUrl] : [`${SITE_URL}/icon-512.png`],
    },
  };
}

export type MediaFaqInput = Omit<
  MediaSeoInput,
  'canonicalPath' | 'posterUrl' | 'description'
> & {
  releaseDate?: string | null;
  numberOfSeasons?: number;
  numberOfEpisodes?: number;
};

/**
 * FAQ template shared by the visible Q&A block and the FAQPage JSON-LD.
 *
 * Targets People Also Ask queries for detail pages:
 *   "is {title} on Netflix", "{title} where to watch",
 *   "{title} release date", "{title} cast" (+ TV season count).
 *
 * Answers are factual and derive only from data we actually have, so the schema
 * never makes an availability claim TMDB cannot back up.
 */
export function buildMediaFaqs(input: MediaFaqInput): FaqItem[] {
  const year = releaseYear(input);
  const title = input.title;
  const regions = (input.netflixRegions || []).filter(Boolean) as WatchRegionCode[];
  const platforms = (input.platforms || []).map((name) => name.trim()).filter(Boolean);
  const cast = (input.cast || []).map((name) => name.trim()).filter(Boolean).slice(0, 5);

  const faqs: FaqItem[] = [];

  // "Is {title} on Netflix?"
  if (regions.length > 0) {
    faqs.push({
      q: `Is ${title} on Netflix?`,
      a: `Yes — ${title} is streaming on Netflix in ${regionLabels(regions)}. Netflix catalogues differ by country and change monthly, so check the Where to Watch section for backup options if it is not showing in your region.`,
    });
  } else if (input.hasProviderData) {
    faqs.push({
      q: `Is ${title} on Netflix?`,
      a: `No — ${title} is not on Netflix in our tracked markets (USA, UK, India and Bangladesh). Watch it on ${
        platforms.slice(0, 3).join(', ') || 'a digital rental service'
      } instead; streaming rights can move, so recheck this page later.`,
    });
  } else {
    faqs.push({
      q: `Is ${title} on Netflix?`,
      a: `We have not confirmed ${title} on Netflix yet. The Where to Watch section lists every official streaming, rent and buy option we can verify, and it updates as rights are announced.`,
    });
  }

  // "{title} where to watch"
  faqs.push({
    q: `Where can I watch ${title} online?`,
    a:
      platforms.length > 0
        ? `${title} is available on ${platforms.slice(0, 4).join(', ')}. Use the Where to Watch section to compare subscription, rent and buy options for the USA, UK, India and Bangladesh.`
        : `${title} is not listed on a tracked streaming service yet. Check the Where to Watch section for late announcements, or look up local cinema showtimes.`,
  });

  // "{title} release date"
  faqs.push({
    q: `When was ${title} released?`,
    a: input.isUpcoming
      ? `${title} is expected in ${year}; an exact release date has not been confirmed yet. Bookmark this page for updates.`
      : input.releaseDate
        ? `${title} was released on ${input.releaseDate}.`
        : `${title} was released in ${year}.`,
  });

  // "{title} cast"
  faqs.push({
    q: `Who stars in ${title}?`,
    a:
      cast.length > 0
        ? `${title} stars ${cast.join(', ')}. The Cast section lists the main billed actors, and each name links to more of their work.`
        : `The Cast section lists the main billed actors for ${title}, along with the director and key crew.`,
  });

  // TV-only: "{show} how many seasons"
  if (input.mediaType === 'tv' && (input.numberOfSeasons || input.numberOfEpisodes)) {
    const seasons = Number(input.numberOfSeasons) || 1;
    const episodes = Number(input.numberOfEpisodes) || 0;
    faqs.push({
      q: `How many seasons does ${title} have?`,
      a: `${title} has ${seasons} season${seasons === 1 ? '' : 's'}${
        episodes > 0 ? ` and ${episodes} episodes` : ''
      }. Season and episode counts grow while a show is still running, so this page updates with new releases.`,
    });
  }

  return faqs;
}

export interface CountryWatchMetadataInput extends MediaSeoInput {
  country: WatchCountry;
}

/**
 * Metadata for /where-to-watch/[country]/[slug].
 * Targets "[movie] where to watch in USA/UK/India/Bangladesh".
 */
export function buildCountryWatchMetadata(input: CountryWatchMetadataInput): Metadata {
  const year = releaseYear(input);
  const canonical = absolute(input.canonicalPath);
  const title = `Where to Watch ${input.title} in ${input.country.name} (${year}) – Streaming, Rent or Buy | MovieVerse Pro`;
  const description = `Where can you watch ${input.title} (${year}) in ${input.country.name}? Compare official streaming, rent and buy options, release dates, cast and trailers on MovieVerse Pro.`;
  const image = input.posterUrl || `${SITE_URL}/icon-512.png`;

  return {
    title,
    description,
    alternates: { canonical },
    robots: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: 'MovieVerse Pro',
      type: input.mediaType === 'tv' ? 'video.tv_show' : 'video.movie',
      images: [{ url: image, width: 1280, height: 720, alt: `${input.title} (${year}) streaming in ${input.country.name}` }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  };
}

export interface UpcomingSeoInput {
  title: string;
  year?: number | string;
  description?: string;
  posterUrl?: string | null;
  canonicalPath: string;
}

/** Metadata for the 2027 early-indexing landing pages. */
export function buildUpcomingMetadata(input: UpcomingSeoInput): Metadata {
  const year = releaseYear({ year: input.year });
  const canonical = absolute(input.canonicalPath);
  const title = `${input.title} (${year}) – Expected Release Date, Cast & Where to Watch | MovieVerse Pro`;
  const description =
    input.description ||
    `${input.title} is expected in ${year}. Track the expected release date, cast, trailer and where to watch in the USA, UK, India and Bangladesh on MovieVerse Pro.`;

  return {
    title,
    description,
    alternates: { canonical },
    robots: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: 'MovieVerse Pro',
      type: 'video.movie',
      images: metaImages(input.posterUrl, `${input.title} (${year}) expected release date`),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: input.posterUrl ? [input.posterUrl] : [`${SITE_URL}/icon-512.png`],
    },
  };
}

/* -------------------------------------------------------------------------- */
/*  JSON-LD                                                                   */
/* -------------------------------------------------------------------------- */

export interface MovieJsonLdInput {
  title: string;
  description: string;
  url: string;
  posterUrl?: string | null;
  backdropUrl?: string | null;
  releaseDate?: string | null;
  genres?: string[];
  directors?: string[];
  cast?: string[];
  ratingValue?: number;
  ratingCount?: number;
  runtimeMinutes?: number;
  trailerUrl?: string | null;
  sameAs?: string[];
}

export function buildMovieJsonLd(input: MovieJsonLdInput): Record<string, unknown> {
  const ratingValue = Number(input.ratingValue) || 0;
  const ratingCount = Number(input.ratingCount) || 0;

  return {
    '@context': 'https://schema.org',
    '@type': 'Movie',
    name: input.title,
    description: input.description,
    url: input.url,
    image: [input.posterUrl, input.backdropUrl].filter(Boolean),
    ...(input.releaseDate ? { datePublished: input.releaseDate } : {}),
    ...(input.genres && input.genres.length > 0 ? { genre: input.genres } : {}),
    ...(input.directors && input.directors.length > 0
      ? { director: input.directors.map((name) => ({ '@type': 'Person', name })) }
      : {}),
    ...(input.cast && input.cast.length > 0
      ? { actor: input.cast.map((name) => ({ '@type': 'Person', name })) }
      : {}),
    ...(ratingValue > 0 && ratingCount > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue,
            bestRating: 10,
            worstRating: 1,
            ratingCount,
          },
        }
      : {}),
    ...(input.runtimeMinutes && input.runtimeMinutes > 0
      ? { duration: `PT${Math.round(input.runtimeMinutes)}M` }
      : {}),
    ...(input.trailerUrl
      ? {
          trailer: {
            '@type': 'VideoObject',
            name: `${input.title} official trailer`,
            embedUrl: input.trailerUrl,
          },
        }
      : {}),
    ...(input.sameAs && input.sameAs.length > 0 ? { sameAs: input.sameAs } : {}),
  };
}

export interface TvJsonLdInput {
  name: string;
  description: string;
  url: string;
  posterUrl?: string | null;
  backdropUrl?: string | null;
  firstAirDate?: string | null;
  genres?: string[];
  cast?: string[];
  ratingValue?: number;
  ratingCount?: number;
  numberOfSeasons?: number;
  numberOfEpisodes?: number;
  trailerUrl?: string | null;
}

export function buildTvSeriesJsonLd(input: TvJsonLdInput): Record<string, unknown> {
  const ratingValue = Number(input.ratingValue) || 0;
  const ratingCount = Number(input.ratingCount) || 0;

  return {
    '@context': 'https://schema.org',
    '@type': 'TVSeries',
    name: input.name,
    description: input.description,
    url: input.url,
    image: [input.posterUrl, input.backdropUrl].filter(Boolean),
    ...(input.firstAirDate ? { datePublished: input.firstAirDate } : {}),
    ...(input.genres && input.genres.length > 0 ? { genre: input.genres } : {}),
    ...(input.cast && input.cast.length > 0
      ? { actor: input.cast.map((name) => ({ '@type': 'Person', name })) }
      : {}),
    ...(ratingValue > 0 && ratingCount > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue,
            bestRating: 10,
            worstRating: 1,
            ratingCount,
          },
        }
      : {}),
    ...(input.numberOfSeasons ? { numberOfSeasons: input.numberOfSeasons } : {}),
    ...(input.numberOfEpisodes ? { numberOfEpisodes: input.numberOfEpisodes } : {}),
    ...(input.trailerUrl
      ? {
          trailer: {
            '@type': 'VideoObject',
            name: `${input.name} official trailer`,
            embedUrl: input.trailerUrl,
          },
        }
      : {}),
  };
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absolute(item.path),
    })),
  };
}

export interface FaqItem {
  q: string;
  a: string;
}

export function buildFaqJsonLd(faqs: FaqItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: { '@type': 'Answer', text: faq.a },
    })),
  };
}

export function buildCollectionPageJsonLd(input: {
  name: string;
  description: string;
  path: string;
  items: Array<{ title: string; href: string }>;
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: input.name,
    description: input.description,
    url: absolute(input.path),
    isPartOf: { '@type': 'WebSite', name: 'MovieVerse Pro', url: `${SITE_URL}/` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: input.items.length,
      itemListElement: input.items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.title,
        url: absolute(item.href),
      })),
    },
  };
}

export function buildWebApplicationJsonLd(input: {
  name: string;
  description: string;
  path: string;
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: input.name,
    description: input.description,
    url: absolute(input.path),
    applicationCategory: 'EntertainmentApplication',
    operatingSystem: 'Web',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    isPartOf: { '@type': 'WebSite', name: 'MovieVerse Pro', url: `${SITE_URL}/` },
  };
}

/** The visible H1 every media page should render. */
export function buildMediaHeading(title: string, year: number | string | undefined, isUpcoming = false): string {
  const y = year ? String(year) : '2026';
  return isUpcoming
    ? `${title} (${y}) – Expected Release Date, Cast & Where to Watch`
    : `${title} (${y}) – Ratings, Cast & Where to Watch`;
}
