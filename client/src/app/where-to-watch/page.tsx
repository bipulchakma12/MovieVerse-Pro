import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, Globe2, Play, Search } from 'lucide-react';

import JsonLd from '@/components/JsonLd';
import { buildBreadcrumbJsonLd, buildCollectionPageJsonLd, buildFaqJsonLd } from '@/utils/programmaticSeo';
import { SITE_URL } from '@/utils/sitemap';
import { WATCH_COUNTRIES } from '@/utils/watchProviders';

const title = 'Where to Watch Movies & TV by Country | MovieVerse Pro';
const description =
  'Find where to watch movies and TV shows in the USA, UK, India and Bangladesh. Compare Netflix, Prime Video, Disney+, JioHotstar, Sky and local platforms for 2026/2027 releases.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/where-to-watch' },
  robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  openGraph: { title, description, url: `${SITE_URL}/where-to-watch`, siteName: 'MovieVerse Pro', type: 'website', images: [{ url: "https://www.movieversepro.xyz/og-default.svg", width: 1200, height: 630, alt: "MovieVerse Pro - Movie Ratings, Cast & Where to Watch" }] },
  twitter: { card: 'summary_large_image', title, description },
};

const faqs = [
  {
    q: 'How do I find where to watch a movie in my country?',
    a: 'Choose your country below, open any movie or search for a title, then select your country tab on the movie page. We show official streaming, rent and buy options powered by TMDB and JustWatch.',
  },
  {
    q: 'Why does streaming availability differ between the USA, UK, India and Bangladesh?',
    a: 'Licensing is negotiated country by country. A film can be on Netflix in the UK, Prime Video in India, and unavailable in Bangladesh on the same day. Always confirm with the provider.',
  },
  {
    q: 'Is Bangladesh streaming data complete?',
    a: 'Not yet. TMDB and JustWatch coverage for Bangladeshi providers is still growing. When no official local provider is tracked, we say so clearly instead of guessing.',
  },
  {
    q: 'Does MovieVerse Pro show illegal streams?',
    a: 'This where-to-watch section links only to official provider pages and JustWatch availability data. Use the legal option for your region.',
  },
];

export default function WhereToWatchIndexPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-3 pb-16 pt-24 sm:px-6 lg:px-8">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Where to Watch', path: '/where-to-watch' },
        ])}
      />
      <JsonLd
        data={buildCollectionPageJsonLd({
          name: 'Where to Watch Movies & TV Shows by Country',
          description,
          path: '/where-to-watch',
          items: WATCH_COUNTRIES.map((country) => ({
            title: `Where to watch in ${country.name}`,
            href: `/where-to-watch/${country.slug}`,
          })),
        })}
      />
      <JsonLd data={buildFaqJsonLd(faqs)} />

      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] text-slate-400 sm:text-xs">
        <Link href="/" className="hover:text-brand-400">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-slate-200">Where to Watch</span>
      </nav>

      <header className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#1a1b24] via-[#14151c] to-[#0b0c10] p-6 shadow-2xl sm:p-10">
        <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-brand-600/20 blur-3xl" />
        <div className="relative z-10 max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-300">
            <Globe2 className="h-3 w-3" /> 4 countries · 2026/2027 releases
          </span>
          <h1 className="text-2xl font-black leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
            Where to Watch Movies &amp; TV Shows by Country
          </h1>
          <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
            Stop guessing which platform has the film. Choose your country to see official streaming, rent and buy
            options for 2026 and 2027 releases — from Hollywood blockbusters to South Indian and Bangladeshi cinema.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href="/movie-picker"
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-4 py-2 text-xs font-bold text-white transition-all hover:scale-105 hover:bg-brand-700"
            >
              <Play className="h-3.5 w-3.5 fill-current" /> Find a movie to watch
            </Link>
            <Link
              href="/search"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-bold text-white transition-all hover:bg-white/20"
            >
              <Search className="h-3.5 w-3.5" /> Search a title
            </Link>
          </div>
        </div>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {WATCH_COUNTRIES.map((country) => (
          <Link
            key={country.code}
            href={`/where-to-watch/${country.slug}`}
            className="group rounded-2xl border border-white/10 bg-[#14151c] p-5 transition-all hover:border-brand-500/40 hover:bg-[#191a24] sm:p-7"
          >
            <div className="flex items-center justify-between">
              <span className="rounded-full border border-brand-500/30 bg-brand-600/20 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-brand-300">
                {country.code}
              </span>
              <ChevronRight className="h-4 w-4 text-slate-500 transition-transform group-hover:translate-x-1 group-hover:text-brand-400" />
            </div>
            <h2 className="mt-3 text-xl font-black text-white">{country.name}</h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-400 sm:text-sm">{country.intro}</p>
            <p className="mt-3 text-[11px] font-semibold text-brand-300">
              {country.searchPatterns.slice(0, 2).join(' · ')}
            </p>
          </Link>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white sm:text-2xl">Where to watch — FAQ</h2>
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

      <p className="text-[11px] leading-relaxed text-slate-500">
        This product uses the TMDB API but is not endorsed or certified by TMDB. Streaming availability data provided
        by JustWatch.
      </p>
    </div>
  );
}
