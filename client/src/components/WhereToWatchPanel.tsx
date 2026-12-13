'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import {
  JUSTWATCH_ATTRIBUTION,
  TMDB_ATTRIBUTION,
  WATCH_COUNTRIES,
  whereToWatchPath,
  type CountryWatchProviders,
  type WatchCountryCode,
} from '@/utils/watchProviders';

export type ProvidersByCountry = Partial<Record<WatchCountryCode, CountryWatchProviders>>;

/**
 * Country-aware "Where to watch" panel shared by movie and TV detail pages.
 *
 * TMDB requires attribution whenever provider data is displayed; the JustWatch
 * credit is shown directly beneath the provider rows and links to the exact
 * JustWatch country page returned by TMDB.
 */
export default function WhereToWatchPanel({
  title,
  canonicalSlug,
  mediaType = 'movie',
  providers,
  initialCountry = 'US',
}: {
  title: string;
  canonicalSlug: string;
  mediaType?: 'movie' | 'tv';
  providers?: ProvidersByCountry;
  initialCountry?: WatchCountryCode;
}) {
  const [activeCountry, setActiveCountry] = useState<WatchCountryCode>(initialCountry);
  const countryProviders = providers?.[activeCountry];
  const activeCountryConfig = WATCH_COUNTRIES.find((country) => country.code === activeCountry);

  return (
    <section className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 border-b border-white/10 pb-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-black text-white sm:text-3xl">Where to Watch {title}</h2>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Official streaming, rental and purchase options by country.
          </p>
        </div>
        {activeCountryConfig && (
          <Link
            href={whereToWatchPath(activeCountryConfig.slug, canonicalSlug, mediaType)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-300 transition-colors hover:text-white"
          >
            Full {activeCountryConfig.name} guide <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Choose a country">
        {WATCH_COUNTRIES.map((country) => {
          const selected = country.code === activeCountry;
          return (
            <button
              key={country.code}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveCountry(country.code)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all ${
                selected
                  ? 'border-brand-500 bg-brand-600 text-white shadow-lg shadow-brand-600/25'
                  : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-brand-500/40 hover:text-white'
              }`}
            >
              {country.name}
              {country.code === 'BD' && <span className="ml-1.5 text-[10px] opacity-70">বাংলা</span>}
            </button>
          );
        })}
      </div>

      {countryProviders && countryProviders.groups.length > 0 ? (
        <div className="space-y-5">
          {countryProviders.groups.map((group) => (
            <div key={group.bucket} className="space-y-2">
              <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                {group.label}
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {group.providers.map((provider) => (
                  <a
                    key={`${group.bucket}-${provider.id}`}
                    href={countryProviders.justWatchUrl || JUSTWATCH_ATTRIBUTION.href}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#14151c] px-3 py-2 transition-all hover:border-brand-500/40 hover:bg-[#191a24]"
                    title={`${provider.name} — check availability on JustWatch`}
                  >
                    {provider.logoUrl ? (
                      <img
                        src={provider.logoUrl}
                        alt={`${provider.name} logo`}
                        width={24}
                        height={24}
                        className="h-6 w-6 rounded-md object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-600/20 text-[10px] font-black text-brand-300">
                        {provider.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                    <span className="text-xs font-bold text-slate-200">{provider.name}</span>
                  </a>
                ))}
              </div>
            </div>
          ))}

          <p className="text-[11px] leading-relaxed text-slate-500">
            Streaming availability data provided by{' '}
            <a
              href={countryProviders.justWatchUrl || JUSTWATCH_ATTRIBUTION.href}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="font-semibold text-slate-300 underline decoration-slate-600 underline-offset-2 hover:text-white"
            >
              JustWatch
            </a>
            . Movie and provider metadata from{' '}
            <a
              href={TMDB_ATTRIBUTION.href}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="font-semibold text-slate-300 underline decoration-slate-600 underline-offset-2 hover:text-white"
            >
              TMDB
            </a>
            . Availability can change without notice.
          </p>
        </div>
      ) : (
        <div className="space-y-2 rounded-2xl border border-dashed border-white/15 bg-[#14151c]/70 p-5 sm:p-6">
          <p className="text-sm font-bold text-white">
            {activeCountry === 'BD'
              ? 'বাংলাদেশে অফিসিয়াল স্ট্রিমিং এখনও ঘোষণা করা হয়নি'
              : `No official ${activeCountryConfig?.name || ''} provider tracked yet`}
          </p>
          <p className="text-xs leading-relaxed text-slate-400 sm:text-sm">
            {activeCountry === 'BD'
              ? 'TMDB-তে বাংলাদেশের জন্য এই ছবির স্ট্রিমিং তথ্য এখনও নেই। মুক্তির তারিখ ও কাস্টের তথ্য উপরে দেখুন; অফিসিয়াল প্ল্যাটফর্ম ঘোষণা হলে এই পেজ আপডেট হবে।'
              : countryProviders?.note ||
                'This title has no confirmed digital release in this country yet. Check back closer to the home-video date.'}
          </p>
          <p className="text-[11px] text-slate-500">
            Provider data by JustWatch · Metadata by TMDB. Global options may require a regional account.
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-2 pt-1">
        {WATCH_COUNTRIES.map((country) => (
          <Link
            key={country.code}
            href={whereToWatchPath(country.slug, canonicalSlug, mediaType)}
            className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] font-semibold text-slate-300 transition-all hover:border-brand-500/40 hover:text-white"
          >
            {title} in {country.name}
          </Link>
        ))}
      </div>
    </section>
  );
}
