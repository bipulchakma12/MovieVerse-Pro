/**
 * Canonical streaming provider names shared by server templates and the
 * detail-page sections. Kept dependency-free so client components can import
 * it without pulling in the server-side watch-provider fetchers.
 */

/** Trimmed provider names so the UI never shows "Amazon Video" and "Prime Video". */
export function canonicalProviderName(name: string): string {
  const normalized = (name || '').trim();
  const aliases: Record<string, string> = {
    'Amazon Prime Video': 'Prime Video',
    'Amazon Video': 'Prime Video',
    'Prime Video with Ads': 'Prime Video',
    'HBO Max Amazon Channel': 'Max',
    'HBO Max': 'Max',
    'Netflix Standard with Ads': 'Netflix',
    'Netflix basic with Ads': 'Netflix',
    'Disney Plus': 'Disney+',
    'Apple TV': 'Apple TV+',
    'Apple TV Store': 'Apple TV',
    'Sony Liv': 'SonyLIV',
    'Jio Hotstar': 'JioHotstar',
    'Paramount Plus': 'Paramount+',
    'Peacock Premium': 'Peacock',
  };
  return aliases[normalized] || normalized;
}

export const WATCH_REGION_CODES = ['US', 'GB', 'IN', 'BD'] as const;

export type WatchRegionCode = (typeof WATCH_REGION_CODES)[number];

export const WATCH_REGION_LABELS: Record<WatchRegionCode, string> = {
  US: 'USA',
  GB: 'UK',
  IN: 'India',
  BD: 'Bangladesh',
};

export interface RegionProviders {
  link?: string | null;
  flatrate?: string[];
  free?: string[];
  ads?: string[];
  rent?: string[];
  buy?: string[];
}

export type WatchProvidersByRegion = Partial<Record<WatchRegionCode, RegionProviders>>;

export interface ProviderSummary {
  /** Unique canonical platform names across the target markets, subscription first. */
  platforms: string[];
  /** Target markets where the title is included with a Netflix subscription. */
  netflixRegions: WatchRegionCode[];
  /** True once TMDB returned at least one provider row for a target market. */
  hasProviderData: boolean;
}

/** Summarise TMDB `watch/providers` results into the inputs SEO templates need. */
export function summarizeProviders(
  providers: WatchProvidersByRegion | null | undefined
): ProviderSummary {
  const platforms: string[] = [];
  const seen = new Set<string>();
  const netflixRegions: WatchRegionCode[] = [];
  let hasProviderData = false;

  if (!providers) return { platforms, netflixRegions, hasProviderData };

  const push = (name: string) => {
    const canonical = canonicalProviderName(name);
    if (!canonical) return;
    const key = canonical.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    platforms.push(canonical);
  };

  for (const code of WATCH_REGION_CODES) {
    const region = providers[code];
    if (!region) continue;
    const buckets: Array<keyof RegionProviders> = ['flatrate', 'free', 'ads', 'rent', 'buy'];
    for (const bucket of buckets) {
      const list = region[bucket];
      if (!Array.isArray(list)) continue;
      for (const name of list) {
        if (!name) continue;
        hasProviderData = true;
        push(name);
        if (bucket !== 'rent' && bucket !== 'buy' && canonicalProviderName(name) === 'Netflix') {
          if (!netflixRegions.includes(code)) netflixRegions.push(code);
        }
      }
    }
  }

  return { platforms, netflixRegions, hasProviderData };
}
