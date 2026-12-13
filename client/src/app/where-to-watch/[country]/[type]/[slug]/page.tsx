import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Calendar, ChevronRight, ExternalLink, Film, Star, Tv } from 'lucide-react';

import JsonLd from '@/components/JsonLd';
import {
  buildBreadcrumbJsonLd,
  buildCountryWatchMetadata,
  buildFaqJsonLd,
  buildMovieJsonLd,
  buildTvSeriesJsonLd,
} from '@/utils/programmaticSeo';
import { SITE_URL } from '@/utils/sitemap';
import { fetchTMDBMovieDetail, fetchTMDBTvShowDetail } from '@/utils/tmdbClient';
import {
  JUSTWATCH_ATTRIBUTION,
  TMDB_ATTRIBUTION,
  WATCH_COUNTRIES,
  fetchWatchProviders,
  resolveWatchCountry,
  whereToWatchPath,
  type WatchProvider,
} from '@/utils/watchProviders';

type Params = Promise<{ country: string; type: string; slug: string }> | { country: string; type: string; slug: string };

export const revalidate = 86400;

async function resolveParams(params: Params) {
  return await params;
}

async function loadMedia(type: 'movie' | 'tv', slug: string) {
  // The two detail shapes differ (title vs name, releaseYear vs firstAirYear).
  // The caller narrows by `type`, so a shared `any` keeps the template readable.
  return (type === 'movie'
    ? await fetchTMDBMovieDetail(slug)
    : await fetchTMDBTvShowDetail(slug)) as any;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { country: countryParam, type, slug } = await resolveParams(params);
  const country = resolveWatchCountry(countryParam);
  if (!country || (type !== 'movie' && type !== 'tv')) {
    return { title: 'Where to watch — MovieVerse Pro', robots: { index: false, follow: true } };
  }

  try {
    const media = await loadMedia(type, slug);
    if (!media) return { title: 'Where to watch — MovieVerse Pro', robots: { index: false, follow: true } };

    const title = type === 'tv' ? media.name : media.title;
    const year = type === 'tv' ? media.firstAirYear : media.releaseYear;
    const canonicalSlug = media.slug || slug;

    return buildCountryWatchMetadata({
      mediaType: type,
      title,
      year,
      description: media.storyline || media.overview || '',
      posterUrl: media.bannerUrl || media.posterUrl,
      canonicalPath: whereToWatchPath(country.slug, canonicalSlug, type),
      country,
    });
  } catch {
    return { title: 'Where to watch — MovieVerse Pro', robots: { index: false, follow: true } };
  }
}

function providerGroupLabel(bucket: string): string {
  switch (bucket) {
    case 'flatrate':
      return 'Stream with a subscription';
    case 'free':
      return 'Watch free';
    case 'ads':
      return 'Free with ads';
    case 'rent':
      return 'Rent digitally';
    case 'buy':
      return 'Buy digitally';
    default:
      return bucket;
  }
}

function ProviderGrid({ providers, link }: { providers: WatchProvider[]; link: string | null }) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {providers.map((provider) => (
        <a
          key={`${provider.bucket}-${provider.id}`}
          href={link || JUSTWATCH_ATTRIBUTION.href}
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
  );
}

export default async function WhereToWatchCountryPage({ params }: { params: Params }) {
  const { country: countryParam, type: typeParam, slug } = await resolveParams(params);
  const country = resolveWatchCountry(countryParam);
  if (!country || (typeParam !== 'movie' && typeParam !== 'tv')) notFound();
  const mediaType = typeParam as 'movie' | 'tv';

  const media = await loadMedia(mediaType, slug);
  if (!media) notFound();

  const title = mediaType === 'tv' ? media.name : media.title;
  const year = mediaType === 'tv' ? media.firstAirYear || 2026 : media.releaseYear || 2026;
  const canonicalSlug = media.slug || slug;
  const tmdbId = media.tmdbId || String(slug).split('-').pop();
  const providers = await fetchWatchProviders(mediaType, tmdbId, country.code);
  const canonicalPath = whereToWatchPath(country.slug, canonicalSlug, mediaType);

  const cast = Array.isArray(media.credits?.cast)
    ? media.credits.cast.slice(0, 6).map((c: any) => c.name).filter(Boolean)
    : [];
  const directors =
    mediaType === 'movie' && Array.isArray(media.credits?.crew)
      ? media.credits.crew.filter((c: any) => c.job === 'Director').map((c: any) => c.name).filter(Boolean)
      : [];
  const genres = Array.isArray(media.genres) ? media.genres : [];

  const mediaJsonLd =
    mediaType === 'movie'
      ? buildMovieJsonLd({
          title,
          description: media.storyline || media.overview || '',
          url: `${SITE_URL}${canonicalPath}`,
          posterUrl: media.posterUrl,
          backdropUrl: media.bannerUrl,
          releaseDate: media.releaseDate,
          genres,
          directors,
          cast,
          ratingValue: Number(media.ratingAverage) || 0,
          ratingCount: Number(media.ratingCount) || 0,
          runtimeMinutes: Number(media.runtimeMinutes) || undefined,
          trailerUrl: media.trailerUrl,
        })
      : buildTvSeriesJsonLd({
          name: title,
          description: media.storyline || media.overview || '',
          url: `${SITE_URL}${canonicalPath}`,
          posterUrl: media.posterUrl,
          backdropUrl: media.bannerUrl,
          firstAirDate: media.firstAirDate,
          genres,
          cast,
          ratingValue: Number(media.ratingAverage) || 0,
          ratingCount: Number(media.ratingCount) || 0,
          numberOfSeasons: media.numberOfSeasons,
          numberOfEpisodes: media.numberOfEpisodes,
          trailerUrl: media.trailerUrl,
        });

  const faqs = [
    {
      q: `Where can I watch ${title} in ${country.name}?`,
      a: providers.hasData
        ? `${title} is available through ${providers.providers.map((p) => p.name).join(', ')} in ${country.name}. Provider availability changes over time, so confirm on JustWatch before subscribing.`
        : `${title} has no confirmed official provider in ${country.name} yet. This page will be updated when a streaming, rental or purchase option is announced.`,
    },
    {
      q: `Is ${title} on Netflix in ${country.name}?`,
      a: providers.providers.some((p) => p.name.toLowerCase().includes('netflix'))
        ? `Yes — Netflix is listed as an official option for ${title} in ${country.name} according to TMDB / JustWatch data.`
        : `Netflix is not currently listed as an official provider for ${title} in ${country.name}. Availability may change, and other platforms may carry it.`,
    },
    {
      q: `When was ${title} released?`,
      a:
        mediaType === 'movie' && media.releaseDate
          ? `${title} was released on ${media.releaseDate}. The digital release date in ${country.name} can be later than the theatrical date.`
          : `${title} was released in ${year}. Streaming availability in ${country.name} usually follows the theatrical and digital windows.`,
    },
    {
      q: `Can I watch ${title} with ${country.code === 'IN' ? 'Hindi audio or ' : ''}subtitles in ${country.name}?`,
      a: `Audio and subtitle options depend on the platform and the specific listing. Open the provider page on JustWatch to confirm the language tracks available for ${country.name}.`,
    },
  ];

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-3 pb-16 pt-24 sm:px-6 lg:px-8">
      <JsonLd data={mediaJsonLd} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Where to Watch', path: '/where-to-watch' },
          { name: country.name, path: `/where-to-watch/${country.slug}` },
          { name: title, path: canonicalPath },
        ])}
      />
      <JsonLd data={buildFaqJsonLd(faqs)} />

      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap text-[11px] text-slate-400 sm:text-xs">
        <Link href="/" className="hover:text-brand-400">Home</Link>
        <ChevronRight className="h-3.5 w-3.5 flex-shrink-0" />
        <Link href="/where-to-watch" className="hover:text-brand-400">Where to Watch</Link>
        <ChevronRight className="h-3.5 w-3.5 flex-shrink-0" />
        <Link href={`/where-to-watch/${country.slug}`} className="hover:text-brand-400">{country.name}</Link>
        <ChevronRight className="h-3.5 w-3.5 flex-shrink-0" />
        <span className="truncate font-semibold text-slate-200">{title}</span>
      </nav>

      <header className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#1a1b24] via-[#14151c] to-[#0b0c10] p-6 shadow-2xl sm:p-10">
        <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-brand-600/20 blur-3xl" />
        <div className="relative z-10 grid gap-6 lg:grid-cols-[160px_1fr] lg:items-start">
          {media.posterUrl && (
            <div className="mx-auto w-40 overflow-hidden rounded-2xl border-2 border-white/10 shadow-2xl lg:mx-0">
              <img
                src={media.posterUrl}
                alt={`${title} (${year}) poster`}
                width={240}
                height={360}
                className="h-auto w-full object-cover"
                loading="eager"
              />
            </div>
          )}

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-brand-500/30 bg-brand-600/20 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-brand-300">
                {country.name}
              </span>
              <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-300">
                Official provider data
              </span>
            </div>

            <h1 className="text-2xl font-black leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
              Where to Watch {title} in {country.name} ({year})
            </h1>

            <p className="max-w-3xl text-sm leading-relaxed text-slate-300">
              {country.name === 'Bangladesh' && (
                <span className="mb-2 block text-slate-200">
                  {title} — কোথায় দেখবেন, মুক্তির তারিখ এবং কাস্টের তথ্য নিচে দেখুন।{' '}
                </span>
              )}
              {providers.hasData
                ? `Compare every official way to stream, rent or buy ${title} in ${country.name}. Availability is checked against TMDB's JustWatch-powered provider data.`
                : `${title} does not have a confirmed official streaming release in ${country.name} yet. Check the release window, cast and global options below.`}
            </p>

            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-300">
              <span className="flex items-center gap-1.5">
                {mediaType === 'tv' ? <Tv className="h-4 w-4 text-sky-400" /> : <Film className="h-4 w-4 text-brand-400" />}
                {mediaType === 'tv' ? 'TV Series' : 'Movie'}
              </span>
              {Number(media.ratingAverage) > 0 && (
                <span className="flex items-center gap-1.5 text-amber-300">
                  <Star className="h-4 w-4 fill-amber-300" /> {Number(media.ratingAverage).toFixed(1)}/10
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-slate-400" /> {year}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href={`${mediaType === 'tv' ? '/tv' : '/movie'}/${canonicalSlug}`}
                className="rounded-full bg-brand-600 px-4 py-2 text-xs font-bold text-white transition-all hover:scale-105 hover:bg-brand-700"
              >
                Full {mediaType === 'tv' ? 'series' : 'movie'} details
              </Link>
              {providers.justWatchUrl && (
                <a
                  href={providers.justWatchUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-bold text-white transition-all hover:bg-white/20"
                >
                  Check on JustWatch <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <h2 className="text-xl font-black text-white sm:text-2xl">
              {country.name === 'Bangladesh' ? 'কোথায় দেখবেন' : `Streaming, rent and buy options in ${country.name}`}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              {country.name === 'Bangladesh'
                ? 'TMDB-তে বাংলাদেশের অফিসিয়াল ডেটা সীমিত হলেও বৈশ্বিক প্ল্যাটফর্মের তথ্য নিচে দেওয়া হলো।'
                : 'Provider rows are grouped by how you can watch.'}
            </p>
          </div>
          <span className="text-[11px] text-slate-500">Updated daily</span>
        </div>

        {providers.hasData ? (
          <div className="space-y-5">
            {providers.groups.map((group) => (
              <div key={group.bucket} className="space-y-2">
                <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                  {providerGroupLabel(group.bucket)}
                </h3>
                <ProviderGrid providers={group.providers} link={providers.justWatchUrl} />
              </div>
            ))}
            <p className="text-[11px] leading-relaxed text-slate-500">
              Streaming availability data provided by{' '}
              <a
                href={providers.justWatchUrl || JUSTWATCH_ATTRIBUTION.href}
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
              .
            </p>
          </div>
        ) : (
          <div className="space-y-2 rounded-2xl border border-dashed border-white/15 bg-[#14151c]/70 p-5 sm:p-6">
            <p className="text-sm font-bold text-white">
              {country.name === 'Bangladesh'
                ? 'বাংলাদেশে এখনও অফিসিয়াল স্ট্রিমিং পাওয়া যায়নি'
                : `No official provider tracked in ${country.name} yet`}
            </p>
            <p className="text-xs leading-relaxed text-slate-400 sm:text-sm">
              {providers.note ||
                'TMDB has no provider row for this title in this country. The release date and cast are still available above; check back after the digital release window.'}
            </p>
            <p className="text-[11px] text-slate-500">
              Provider data by JustWatch · Metadata by TMDB. Global options may require a regional account.
            </p>
          </div>
        )}
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-3 rounded-2xl border border-white/10 bg-[#14151c] p-5 sm:p-7 lg:col-span-2">
          <h2 className="text-lg font-bold text-white sm:text-xl">
            {title} release date, cast and where to watch
          </h2>
          <p className="text-xs leading-relaxed text-slate-400 sm:text-sm">
            {media.storyline || media.overview || `${title} is listed on MovieVerse Pro with release information and streaming availability.`}
          </p>
          <dl className="grid grid-cols-1 gap-3 border-t border-white/10 pt-3 text-xs sm:grid-cols-3">
            <div>
              <dt className="text-[10px] font-black uppercase tracking-wider text-slate-500">Release date</dt>
              <dd className="mt-1 font-semibold text-slate-200">
                {media.releaseDate || media.firstAirDate || `${year} (expected)`}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-black uppercase tracking-wider text-slate-500">Country</dt>
              <dd className="mt-1 font-semibold text-slate-200">{country.name}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                {country.code === 'IN' ? 'OTT status' : 'Streaming status'}
              </dt>
              <dd className="mt-1 font-semibold text-slate-200">
                {providers.hasData ? 'Available now' : 'Announced later'}
              </dd>
            </div>
          </dl>
          {cast.length > 0 && (
            <div className="border-t border-white/10 pt-3">
              <h3 className="text-[10px] font-black uppercase tracking-wider text-slate-500">Cast</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">{cast.join(', ')}</p>
            </div>
          )}
        </div>

        <aside className="space-y-3 rounded-2xl border border-white/10 bg-[#14151c] p-5 sm:p-7">
          <h2 className="text-sm font-black uppercase tracking-wider text-white">
            {country.code === 'BD' ? 'জনপ্রিয় সার্চ' : 'Popular searches'}
          </h2>
          <ul className="space-y-2 text-[11px] text-slate-400">
            {country.searchPatterns.map((pattern) => (
              <li key={pattern} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-brand-500" />
                <span>{pattern.replace('[movie]', title).replace('[film]', title)}</span>
              </li>
            ))}
          </ul>
          {country.code === 'IN' && (
            <p className="text-[11px] leading-relaxed text-slate-500">
              OTT dates for Indian films are usually announced after the theatrical window. Hindi-dubbed versions can arrive on a different date.
            </p>
          )}
          {country.code === 'BD' && (
            <p className="text-[11px] leading-relaxed text-slate-500">
              বাংলাদেশে হলিউড ও বলিউড ছবি প্রায়ই ভারতে মুক্তির কিছুদিন পরে আসে। অফিসিয়াল প্ল্যাটফর্ম নিশ্চিত না হওয়া পর্যন্ত অপেক্ষা করুন।
            </p>
          )}
        </aside>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white sm:text-2xl">
          {country.code === 'BD' ? 'সাধারণ প্রশ্ন' : `Where to watch ${title} in ${country.name} — FAQ`}
        </h2>
        <div className="divide-y divide-white/5 overflow-hidden rounded-2xl border border-white/10 bg-[#14151c]">
          {faqs.map((faq) => (
            <details key={faq.q} className="group p-4 sm:p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-white">
                {faq.q}
                <ChevronRight className="h-4 w-4 flex-shrink-0 text-brand-400 transition-transform group-open:rotate-90" />
              </summary>
              <p className="pt-2.5 text-xs leading-relaxed text-slate-400 sm:text-sm">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white sm:text-2xl">Where to watch {title} in other countries</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {WATCH_COUNTRIES.map((other) => (
            <Link
              key={other.code}
              href={whereToWatchPath(other.slug, canonicalSlug, mediaType)}
              className={`rounded-2xl border p-4 transition-all ${
                other.code === country.code
                  ? 'border-brand-500/40 bg-brand-600/20 text-white'
                  : 'border-white/10 bg-[#14151c] text-slate-300 hover:border-brand-500/40 hover:bg-[#191a24]'
              }`}
            >
              <span className="text-[10px] font-black uppercase tracking-wider text-brand-400">
                {other.name}
              </span>
              <span className="mt-1 block text-sm font-black">{title}</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
