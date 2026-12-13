/**
 * TMDB "Watch Providers" country mapping for MovieVerse Pro.
 *
 * TMDB publishes availability per ISO-3166-1 region. The site targets four
 * commercial markets — USA, UK, India and Bangladesh — so this module owns the
 * single source of truth for:
 *
 *   • route slugs            /where-to-watch/{usa|uk|india|bangladesh}/...
 *   • TMDB region codes      US | GB | IN | BD
 *   • provider bucket names  flatrate / free / ads / rent / buy
 *   • regional provider IDs  used by the movie picker
 *   • JustWatch + TMDB attribution strings (required by the TMDB terms)
 *
 * Bangladesh regularly has no provider rows returned by TMDB. A sparse result
 * is therefore a first-class state, not an error, and the UI explains that no
 * official digital release has been tracked yet.
 */

import { TMDB_API_KEY, TMDB_BASE_URL } from '@/utils/tmdbClient';

export type WatchCountryCode = 'US' | 'GB' | 'IN' | 'BD';
export type WatchCountrySlug = 'usa' | 'uk' | 'india' | 'bangladesh';

export interface WatchCountry {
  code: WatchCountryCode;
  slug: WatchCountrySlug;
  /** Display name used in headings and metadata. */
  name: string;
  adjective: string;
  locale: string;
  /** Used in copy where a local spelling is valuable for long-tail search. */
  localName?: string;
  /** True when TMDB usually returns provider data for this region. */
  hasDenseProviderData: boolean;
  /** Country-specific long-tail query patterns. */
  searchPatterns: string[];
  /** Bilingual strings for the Bangladesh landing pages. */
  bengali?: {
    heading: string;
    providers: string;
    noProviders: string;
    releaseDate: string;
    cast: string;
    faqTitle: string;
  };
  /** Short paragraph shown on country hub pages. */
  intro: string;
}

export const WATCH_COUNTRIES: WatchCountry[] = [
  {
    code: 'US',
    slug: 'usa',
    name: 'USA',
    adjective: 'American',
    locale: 'en-US',
    hasDenseProviderData: true,
    searchPatterns: [
      '[movie] release date',
      '[movie] cast',
      '[movie] streaming date',
      'best movies on Netflix',
      'best movies on Disney Plus',
    ],
    intro:
      'Find every official way to stream, rent or buy a movie in the United States. We track Netflix, Prime Video, Disney+, Hulu, Max, Apple TV and the major US rental stores, then link you straight to the provider.',
  },
  {
    code: 'GB',
    slug: 'uk',
    name: 'UK',
    adjective: 'British',
    locale: 'en-GB',
    hasDenseProviderData: true,
    searchPatterns: [
      '[movie] UK release date',
      '[movie] Sky',
      '[movie] Netflix UK',
      'when will [movie] be on streaming UK',
    ],
    intro:
      'Find where to watch a movie in the United Kingdom. UK availability differs from the US, so this page tracks Sky, Now, BBC iPlayer, ITVX, Channel 4, Netflix UK, Prime Video UK and digital rental stores separately.',
  },
  {
    code: 'IN',
    slug: 'india',
    name: 'India',
    adjective: 'Indian',
    locale: 'en-IN',
    hasDenseProviderData: true,
    searchPatterns: [
      '[movie] OTT release date',
      '[movie] box office collection',
      '[movie] Hindi dubbed release',
      'best South Indian movies on Netflix',
      '[movie] where to watch online',
    ],
    intro:
      'Find the OTT release date and official streaming partner for a film in India. We track Netflix, Prime Video, JioHotstar, Zee5, SonyLIV, Sun NXT, aha, Hoichoi and other Indian platforms, including Hindi-dubbed availability notes.',
  },
  {
    code: 'BD',
    slug: 'bangladesh',
    name: 'Bangladesh',
    adjective: 'Bangladeshi',
    locale: 'bn-BD',
    localName: 'বাংলাদেশ',
    hasDenseProviderData: false,
    searchPatterns: [
      'নতুন বাংলা মুভি ২০২৬',
      '[movie] মুক্তির তারিখ',
      '[film] কাস্ট',
      '[movie] where to watch in Bangladesh',
      'Bangladesh streaming release date',
    ],
    bengali: {
      heading: 'কোথায় দেখবেন',
      providers: 'স্ট্রিমিং প্ল্যাটফর্ম',
      noProviders: 'বাংলাদেশে এখনও অফিসিয়াল স্ট্রিমিং তথ্য পাওয়া যায়নি।',
      releaseDate: 'মুক্তির তারিখ',
      cast: 'কাস্ট',
      faqTitle: 'সাধারণ প্রশ্ন',
    },
    intro:
      'Find where to watch a movie in Bangladesh. TMDB coverage for Bangladeshi providers is still growing, so this page clearly separates confirmed local platforms from global options that may require a regional account. বাংলা মুভি ও হলিউড ছবির মুক্তির তারিখ, কাস্ট এবং কোথায় দেখবেন — সব এক জায়গায়।',
  },
];

const COUNTRY_BY_SLUG = new Map(WATCH_COUNTRIES.map((country) => [country.slug, country]));
const COUNTRY_BY_CODE = new Map(WATCH_COUNTRIES.map((country) => [country.code, country]));

/** Resolves a route slug (usa/uk/india/bangladesh) or ISO code (US/GB/IN/BD). */
export function resolveWatchCountry(value: string): WatchCountry | undefined {
  const normalized = decodeURIComponent(value || '').trim().toLowerCase();
  if (!normalized) return undefined;
  return (
    COUNTRY_BY_SLUG.get(normalized as WatchCountrySlug) ||
    COUNTRY_BY_CODE.get(normalized.toUpperCase() as WatchCountryCode)
  );
}

export function getWatchCountryByCode(code: WatchCountryCode): WatchCountry {
  return COUNTRY_BY_CODE.get(code) || WATCH_COUNTRIES[0];
}

export const PROVIDER_BUCKETS = ['flatrate', 'free', 'ads', 'rent', 'buy'] as const;
export type ProviderBucket = (typeof PROVIDER_BUCKETS)[number];

export const PROVIDER_BUCKET_LABELS: Record<ProviderBucket, string> = {
  flatrate: 'Stream with a subscription',
  free: 'Watch free',
  ads: 'Free with ads',
  rent: 'Rent digitally',
  buy: 'Buy digitally',
};

export interface WatchProvider {
  id: number;
  name: string;
  logoUrl: string | null;
  bucket: ProviderBucket;
  /** Lower is more important, according to TMDB display_priority. */
  priority: number;
}

export interface CountryWatchProviders {
  country: WatchCountry;
  providers: WatchProvider[];
  /** Providers grouped in the order the UI should render them. */
  groups: Array<{ bucket: ProviderBucket; label: string; providers: WatchProvider[] }>;
  /** JustWatch deep link returned by TMDB. */
  justWatchUrl: string | null;
  /** True when TMDB returned at least one provider row. */
  hasData: boolean;
  /** Sparse regions (e.g. Bangladesh) get an explanatory note instead of an error. */
  status: 'available' | 'sparse' | 'none';
  note?: string;
}

interface TmdbProviderRow {
  provider_id?: number;
  provider_name?: string;
  logo_path?: string | null;
  display_priority?: number;
}

interface TmdbWatchProviderResponse {
  id?: number;
  results?: Record<
    string,
    Partial<Record<ProviderBucket, TmdbProviderRow[]>> & { link?: string }
  >;
}

/** Trimmed provider names so the UI never shows "Amazon Video" and "Prime Video". */
export function canonicalProviderName(name: string): string {
  const normalized = (name || '').trim();
  const aliases: Record<string, string> = {
    'Amazon Prime Video': 'Prime Video',
    'Amazon Video': 'Prime Video',
    'Prime Video with Ads': 'Prime Video',
    'Disney Plus': 'Disney+',
    'Apple TV': 'Apple TV+',
    'Apple TV Store': 'Apple TV',
    'Sony Liv': 'SonyLIV',
    'Jio Hotstar': 'JioHotstar',
    'HBO Max': 'Max',
    'Paramount Plus': 'Paramount+',
    'Peacock Premium': 'Peacock',
  };
  return aliases[normalized] || normalized;
}

function providerLogo(logoPath: string | null | undefined): string | null {
  return logoPath ? `https://image.tmdb.org/t/p/w92${logoPath}` : null;
}

/**
 * Fetches and normalises TMDB watch providers for one movie/TV show and one
 * country. Network failures are intentionally swallowed: a detail page must
 * still render when TMDB's provider endpoint is unavailable.
 */
export async function fetchWatchProviders(
  mediaType: 'movie' | 'tv',
  id: string | number,
  countryCode: WatchCountryCode
): Promise<CountryWatchProviders> {
  const country = getWatchCountryByCode(countryCode);
  const fallback: CountryWatchProviders = {
    country,
    providers: [],
    groups: [],
    justWatchUrl: null,
    hasData: false,
    status: 'none',
    note: country.bengali?.noProviders,
  };

  try {
    const res = await fetch(
      `${TMDB_BASE_URL}/${mediaType}/${id}/watch/providers?api_key=${process.env.TMDB_API_KEY || TMDB_API_KEY}`,
      {
        next: { revalidate: 86400 },
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!res.ok) return fallback;

    const data = (await res.json()) as TmdbWatchProviderResponse;
    const region = data?.results?.[countryCode];
    if (!region) return fallback;

    const byId = new Map<string, WatchProvider>();
    for (const bucket of PROVIDER_BUCKETS) {
      for (const row of region[bucket] || []) {
        if (!row?.provider_id || !row?.provider_name) continue;
        const key = `${row.provider_id}`;
        // A provider can appear in more than one bucket; subscription wins.
        if (byId.has(key)) continue;
        byId.set(key, {
          id: row.provider_id,
          name: canonicalProviderName(row.provider_name),
          logoUrl: providerLogo(row.logo_path),
          bucket,
          priority: typeof row.display_priority === 'number' ? row.display_priority : 999,
        });
      }
    }

    const providers = Array.from(byId.values()).sort((a, b) => a.priority - b.priority);
    const groups = PROVIDER_BUCKETS.map((bucket) => ({
      bucket,
      label: PROVIDER_BUCKET_LABELS[bucket],
      providers: providers.filter((provider) => provider.bucket === bucket),
    })).filter((group) => group.providers.length > 0);

    const justWatchUrl = region.link || null;
    const hasData = providers.length > 0;

    return {
      country,
      providers,
      groups,
      justWatchUrl,
      hasData,
      status: hasData ? 'available' : country.hasDenseProviderData ? 'none' : 'sparse',
      note: hasData
        ? undefined
        : country.hasDenseProviderData
          ? 'No official provider has been tracked for this title yet. Availability is usually announced closer to the digital release.'
          : country.bengali?.noProviders ||
            'No official provider has been tracked for this title yet. Local availability is announced closer to release.',
    };
  } catch {
    return fallback;
  }
}

/** Fetch all four target markets in parallel (used on movie/TV detail pages). */
export async function fetchWatchProvidersForTargetMarkets(
  mediaType: 'movie' | 'tv',
  id: string | number
): Promise<Record<WatchCountryCode, CountryWatchProviders>> {
  const entries = await Promise.all(
    WATCH_COUNTRIES.map(async (country) => {
      const data = await fetchWatchProviders(mediaType, id, country.code);
      return [country.code, data] as const;
    })
  );
  return Object.fromEntries(entries) as Record<WatchCountryCode, CountryWatchProviders>;
}

/* -------------------------------------------------------------------------- */
/*  Movie Picker platform catalogue                                           */
/* -------------------------------------------------------------------------- */

export interface StreamingPlatform {
  key: string;
  name: string;
  /** TMDB provider ids per region; absent = not offered in that region. */
  providerIds: Partial<Record<WatchCountryCode, number>>;
}

/**
 * Provider ids verified against TMDB's /watch/providers list.
 * Note that Amazon Prime Video uses 119 in India/Bangladesh and 9 in the US/UK.
 */
export const STREAMING_PLATFORMS: StreamingPlatform[] = [
  { key: 'netflix', name: 'Netflix', providerIds: { US: 8, GB: 8, IN: 8, BD: 8 } },
  {
    key: 'prime-video',
    name: 'Prime Video',
    providerIds: { US: 9, GB: 9, IN: 119, BD: 119 },
  },
  { key: 'disney-plus', name: 'Disney+', providerIds: { US: 337, GB: 337 } },
  { key: 'jiohotstar', name: 'JioHotstar', providerIds: { IN: 2336 } },
  { key: 'apple-tv', name: 'Apple TV+', providerIds: { US: 350, GB: 350, IN: 350, BD: 350 } },
  { key: 'hulu', name: 'Hulu', providerIds: { US: 15 } },
  { key: 'max', name: 'Max', providerIds: { US: 1899, GB: 1899 } },
  { key: 'paramount-plus', name: 'Paramount+', providerIds: { US: 531, GB: 531 } },
  { key: 'peacock', name: 'Peacock', providerIds: { US: 386 } },
  { key: 'zee5', name: 'Zee5', providerIds: { IN: 232, BD: 232 } },
  { key: 'sonyliv', name: 'SonyLIV', providerIds: { IN: 237, BD: 237 } },
  { key: 'hoichoi', name: 'Hoichoi', providerIds: { IN: 315, BD: 315 } },
  { key: 'sun-nxt', name: 'Sun NXT', providerIds: { IN: 309 } },
  { key: 'aha', name: 'aha', providerIds: { IN: 532 } },
  { key: 'lionsgate-play', name: 'Lionsgate Play', providerIds: { IN: 561 } },
  { key: 'mx-player', name: 'MX Player', providerIds: { IN: 515 } },
  { key: 'sky-go', name: 'Sky Go', providerIds: { GB: 29 } },
  { key: 'bbc-iplayer', name: 'BBC iPlayer', providerIds: { GB: 38 } },
  { key: 'itvx', name: 'ITVX', providerIds: { GB: 41 } },
  { key: 'channel-4', name: 'Channel 4', providerIds: { GB: 103 } },
  { key: 'mubi', name: 'MUBI', providerIds: { US: 11, GB: 11, IN: 11 } },
  { key: 'crunchyroll', name: 'Crunchyroll', providerIds: { US: 283, GB: 283, IN: 283 } },
  { key: 'tubi', name: 'Tubi', providerIds: { US: 73, GB: 73, IN: 73 } },
];

export function getPlatformsForCountry(countryCode: WatchCountryCode): StreamingPlatform[] {
  return STREAMING_PLATFORMS.filter(
    (platform) => typeof platform.providerIds[countryCode] === 'number'
  );
}

export function findPlatform(key: string): StreamingPlatform | undefined {
  return STREAMING_PLATFORMS.find((platform) => platform.key === key);
}

/* -------------------------------------------------------------------------- */
/*  Attribution (required whenever TMDB / JustWatch provider data is shown)    */
/* -------------------------------------------------------------------------- */

export const TMDB_ATTRIBUTION = {
  label: 'Movie, TV and provider metadata from TMDB',
  href: 'https://www.themoviedb.org/',
  shortLabel: 'TMDB',
} as const;

export const JUSTWATCH_ATTRIBUTION = {
  label: 'Streaming availability data provided by JustWatch',
  href: 'https://www.justwatch.com/',
  shortLabel: 'JustWatch',
} as const;

/** Internal route helpers keep link building consistent across pages. */
export function whereToWatchPath(
  countrySlug: WatchCountrySlug,
  mediaSlug: string,
  mediaType: 'movie' | 'tv' = 'movie'
): string {
  return `/where-to-watch/${countrySlug}/${mediaType}/${mediaSlug}`;
}

export function whereToWatchCountryPath(countrySlug: WatchCountrySlug): string {
  return `/where-to-watch/${countrySlug}`;
}
