import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, Film, Play, Star, Tv } from 'lucide-react';

import JsonLd from '@/components/JsonLd';
import { fetchCollectionItems } from '@/utils/collectionData';
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildFaqJsonLd,
} from '@/utils/programmaticSeo';
import { SITE_URL } from '@/utils/sitemap';
import {
  WATCH_COUNTRIES,
  getPlatformsForCountry,
  resolveWatchCountry,
  whereToWatchPath,
  type WatchCountry,
} from '@/utils/watchProviders';

type Params = Promise<{ country: string }> | { country: string };

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return WATCH_COUNTRIES.map((country) => ({ country: country.slug }));
}

function countryMetadata(country: WatchCountry): Metadata {
  const canonical = `${SITE_URL}/where-to-watch/${country.slug}`;
  const title =
    country.code === 'BD'
      ? `Where to Watch Movies & TV in Bangladesh (2026/2027) — বাংলা গাইড | MovieVerse Pro`
      : `Where to Watch Movies & TV in ${country.name} (2026/2027) — Streaming Guide | MovieVerse Pro`;
  const description =
    country.code === 'BD'
      ? `বাংলাদেশে কোথায় মুভি দেখবেন? Netflix, Prime Video, Hoichoi, Zee5 ও অন্যান্য অফিসিয়াল প্ল্যাটফর্মে 2026/2027 ছবি ও সিরিজের স্ট্রিমিং গাইড।`
      : `Find where to watch movies and TV shows in ${country.name}. Compare Netflix, Prime Video, Disney+, Apple TV and local platforms for 2026/2027 releases, rentals and new episodes.`;

  return {
    title,
    description,
    alternates: { canonical },
    robots: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: 'MovieVerse Pro',
      type: 'website',
      images: [{ url: `${SITE_URL}/icon-512.png`, width: 512, height: 512, alt: `${country.name} streaming guide` }],
    },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { country: countryParam } = await params;
  const country = resolveWatchCountry(countryParam);
  if (!country) return { title: 'Where to Watch — MovieVerse Pro', robots: { index: false, follow: true } };
  return countryMetadata(country);
}

export default async function CountryWatchHubPage({ params }: { params: Params }) {
  const { country: countryParam } = await params;
  const country = resolveWatchCountry(countryParam);
  if (!country) notFound();

  const [movies, series] = await Promise.all([
    fetchCollectionItems({ kind: 'trending', media: 'movie', window: 'week' }, 12),
    fetchCollectionItems({ kind: 'trending', media: 'tv', window: 'week' }, 8),
  ]);
  const platforms = getPlatformsForCountry(country.code);
  const canonicalPath = `/where-to-watch/${country.slug}`;

  const faqs =
    country.code === 'BD'
      ? [
          {
            q: 'বাংলাদেশে নতুন মুভি কোথায় দেখব?',
            a: 'Netflix, Prime Video, Hoichoi, Zee5, SonyLIV এবং Apple TV বাংলাদেশে পাওয়া যায়। প্রতিটি ছবির পেজে দেশভিত্তিক অফিসিয়াল স্ট্রিমিং তথ্য দেওয়া আছে।',
          },
          {
            q: 'Hollywood ছবি বাংলাদেশে কখন আসে?',
            a: 'হলিউড ছবি প্রায়ই গ্লোবাল রিলিজের কয়েক সপ্তাহ থেকে কয়েক মাস পরে বাংলাদেশে অফিসিয়াল স্ট্রিমিংয়ে আসে। নির্দিষ্ট ছবির পেজে সর্বশেষ তথ্য দেখুন।',
          },
          {
            q: 'কোন প্ল্যাটফর্মে বাংলা সিনেমা আছে?',
            a: 'Hoichoi, Chorki এবং Zee5-এ বাংলা কন্টেন্ট পাওয়া যায়। অনুগ্রহ করে নির্দিষ্ট টাইটেলের পেজে উপলব্ধতা যাচাই করুন।',
          },
        ]
      : [
          {
            q: `Where can I watch movies online in ${country.name}?`,
            a: `Use the platform list on this page to compare services available in ${country.name}. Open any title's where-to-watch page to see official streaming, rent and buy options.`,
          },
          {
            q: `Is Netflix available in ${country.name}?`,
            a: country.code === 'IN'
              ? 'Yes. Netflix is available in India, alongside Prime Video, JioHotstar, Zee5, SonyLIV and other local platforms.'
              : `Yes. Netflix is available in ${country.name}. Catalogue titles differ from other regions.`,
          },
          {
            q: `How do I find where to watch a specific movie in ${country.name}?`,
            a: 'Search for the title, open its movie page and select the country tab. Provider data is powered by TMDB and JustWatch and updates automatically.',
          },
        ];

  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Where to Watch', path: '/where-to-watch' },
      { name: country.name, path: canonicalPath },
    ]),
    buildCollectionPageJsonLd({
      name: `Where to Watch Movies & TV in ${country.name}`,
      description: country.intro,
      path: canonicalPath,
      items: [...movies, ...series].map((item) => ({
        title: item.title,
        href: whereToWatchPath(country.slug, item.href.split('/').pop() || item.id, item.type),
      })),
    }),
    buildFaqJsonLd(faqs),
  ];

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-3 pb-16 pt-24 sm:px-6 lg:px-8">
      {jsonLd.map((data, index) => (
        <JsonLd key={index} data={data as Record<string, unknown>} />
      ))}

      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] text-slate-400 sm:text-xs">
        <Link href="/" className="hover:text-brand-400">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/where-to-watch" className="hover:text-brand-400">Where to Watch</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-slate-200">{country.name}</span>
      </nav>

      <header className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#1a1b24] via-[#14151c] to-[#0b0c10] p-6 shadow-2xl sm:p-10">
        <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-brand-600/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-sky-600/10 blur-3xl" />
        <div className="relative z-10 max-w-3xl space-y-4">
          <span className="inline-flex rounded-full border border-brand-500/30 bg-brand-600/20 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-brand-300">
            {country.name} streaming guide
          </span>
          <h1 className="text-2xl font-black leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
            {country.code === 'BD'
              ? 'বাংলাদেশে কোথায় মুভি ও সিরিজ দেখবেন (2026/2027)'
              : `Where to Watch Movies & TV in ${country.name} (2026/2027)`}
          </h1>
          <p className="text-sm leading-relaxed text-slate-300 sm:text-base">{country.intro}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href={`/movie-picker?region=${country.code}`}
              className="rounded-full bg-brand-600 px-4 py-2 text-xs font-bold text-white transition-all hover:scale-105 hover:bg-brand-700"
            >
              What should I watch?
            </Link>
            <Link
              href="/trending"
              className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-bold text-white transition-all hover:bg-white/20"
            >
              Browse trending movies
            </Link>
          </div>
        </div>
      </header>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white sm:text-2xl">
          {country.code === 'BD' ? 'জনপ্রিয় প্ল্যাটফর্ম' : `Streaming platforms in ${country.name}`}
        </h2>
        <div className="flex flex-wrap gap-2">
          {platforms.map((platform) => (
            <Link
              key={platform.key}
              href={`/movie-picker?region=${country.code}&platform=${platform.key}`}
              className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-semibold text-slate-300 transition-all hover:border-brand-500/40 hover:text-white"
            >
              {platform.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between border-b border-white/10 pb-3">
          <h2 className="text-lg font-bold text-white sm:text-2xl">
            Popular movies streaming in {country.name}
          </h2>
          <span className="text-[11px] text-slate-500">Updated weekly</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 sm:gap-5">
          {movies.map((item) => {
            const slug = item.href.split('/').pop() || item.id;
            return (
              <Link
                key={`${item.type}-${item.id}`}
                href={whereToWatchPath(country.slug, slug, 'movie')}
                className="group flex flex-col space-y-2 rounded-2xl border border-white/10 bg-[#14151c] p-1.5 transition-all hover:border-brand-500/40"
              >
                <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-slate-900">
                  <img
                    src={item.posterUrl}
                    alt={`${item.title} poster`}
                    width={342}
                    height={513}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                  <span className="absolute left-1.5 top-1.5 rounded-full bg-brand-600/90 px-2 py-0.5 text-[9px] font-bold text-white">
                    {country.code}
                  </span>
                  {item.rating && (
                    <span className="absolute right-1.5 top-1.5 flex items-center gap-0.5 rounded-md bg-black/80 px-1.5 py-0.5 text-[9px] font-bold text-amber-400">
                      <Star className="h-2.5 w-2.5 fill-amber-400" /> {item.rating}
                    </span>
                  )}
                </div>
                <div className="px-1 pb-1">
                  <h3 className="line-clamp-1 text-xs font-bold text-white group-hover:text-brand-300">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    {item.year || '2026'} · Where to watch
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {series.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-end justify-between border-b border-white/10 pb-3">
            <h2 className="text-lg font-bold text-white sm:text-2xl">
              Popular series in {country.name}
            </h2>
            <Link href="/tv" className="text-[11px] font-bold text-brand-300 hover:text-white">
              All TV shows →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 sm:gap-5">
            {series.map((item) => {
              const slug = item.href.split('/').pop() || item.id;
              return (
                <Link
                  key={`${item.type}-${item.id}`}
                  href={whereToWatchPath(country.slug, slug, 'tv')}
                  className="group flex flex-col space-y-2 rounded-2xl border border-white/10 bg-[#14151c] p-1.5 transition-all hover:border-brand-500/40"
                >
                  <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-slate-900">
                    <img
                      src={item.posterUrl}
                      alt={`${item.title} poster`}
                      width={342}
                      height={513}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                    <span className="absolute left-1.5 top-1.5 flex items-center gap-1 rounded-full bg-sky-600/90 px-2 py-0.5 text-[9px] font-bold text-white">
                      <Tv className="h-2.5 w-2.5" /> TV
                    </span>
                  </div>
                  <div className="px-1 pb-1">
                    <h3 className="line-clamp-1 text-xs font-bold text-white group-hover:text-brand-300">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-[10px] text-slate-500">{item.year || '2026'} · Series</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white sm:text-2xl">
          {country.code === 'BD' ? 'সাধারণ প্রশ্ন' : `Where to watch in ${country.name} — FAQ`}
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
        <h2 className="text-lg font-bold text-white sm:text-2xl">Choose another country</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {WATCH_COUNTRIES.map((other) => (
            <Link
              key={other.code}
              href={`/where-to-watch/${other.slug}`}
              className={`rounded-2xl border p-4 transition-all ${
                other.code === country.code
                  ? 'border-brand-500/40 bg-brand-600/20 text-white'
                  : 'border-white/10 bg-[#14151c] text-slate-300 hover:border-brand-500/40 hover:bg-[#191a24]'
              }`}
            >
              <span className="text-[10px] font-black uppercase tracking-wider text-brand-400">Guide</span>
              <span className="mt-1 block text-sm font-black">{other.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <p className="text-[11px] leading-relaxed text-slate-500">
        Provider data by JustWatch · Movie and TV metadata by TMDB. MovieVerse Pro is not endorsed or certified by
        TMDB. Streaming availability can change without notice.
      </p>
    </main>
  );
}
