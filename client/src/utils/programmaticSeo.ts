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
}

function releaseYear(input: MediaSeoInput): string {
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

/**
 * Canonical metadata for a movie or TV detail page.
 * H1/title pattern: "[Title] (Year) – Ratings, Cast & Where to Watch".
 */
export function buildMediaMetadata(input: MediaSeoInput): Metadata {
  const year = releaseYear(input);
  const typeLabel = input.mediaType === 'tv' ? 'TV Series' : 'Movie';
  const title = input.isUpcoming
    ? `${input.title} (${year}) – Expected Release Date, Cast & Where to Watch | MovieVerse Pro`
    : `${input.title} (${year}) – Ratings, Cast & Where to Watch | MovieVerse Pro`;
  const canonical = absolute(input.canonicalPath);
  const fallbackDescription = `Where to watch ${input.title} (${year}) in the USA, UK, India and Bangladesh. See ratings, cast, trailer, streaming platforms and release information on MovieVerse Pro.`;

  // Build a description from the live movie data: overview + cast + genre.
  // Search snippets that mention top cast and genre closely match long-tail
  // queries like "[movie] cast" and "[movie] genre", which improves CTR.
  const overview = (input.description || '').replace(/\s+/g, ' ').trim();
  const genreText = (input.genres || [])
    .map((genre) => (genre || '').trim())
    .filter(Boolean)
    .slice(0, 2)
    .join(', ');
  const castText = (input.cast || [])
    .map((name) => (name || '').trim())
    .filter(Boolean)
    .slice(0, 3)
    .join(', ');

  // Assemble whole sentences greedily so the snippet is never cut mid-word.
  const candidates: Array<string | null> = [
    overview
      ? `${overview.length > 55 ? overview.slice(0, 55).replace(/\s+\S*$/, '') : overview}.`
      : `${input.title} (${year})${genreText ? ` – ${genreText.toLowerCase()} ${typeLabel.toLowerCase()}` : ''}.`,
    castText ? `Starring ${castText}.` : null,
    genreText ? `Genres: ${genreText}.` : null,
    'Where to watch in the USA, UK, India and Bangladesh.',
  ];

  let description = '';
  for (const segment of candidates) {
    if (!segment) continue;
    const next = description ? `${description} ${segment}` : segment;
    if (next.length > 160) {
      // Keep the already-assembled whole sentences; only truncate if the very
      // first segment alone is too long.
      if (!description) {
        description = `${next.slice(0, 157).replace(/\s+\S*$/, '')}…`;
      }
      break;
    }
    description = next;
  }
  if (!description) description = fallbackDescription;

  return {
    // The layout template appends the brand for short titles; full titles are
    // used here because programmatic queries are long-tail and benefit from it.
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
  const year = releaseYear({ mediaType: 'movie', title: input.title, year: input.year, canonicalPath: input.canonicalPath });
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
