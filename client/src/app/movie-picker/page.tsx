import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, Dices, Sparkles } from 'lucide-react';

import JsonLd from '@/components/JsonLd';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildWebApplicationJsonLd,
} from '@/utils/programmaticSeo';
import { SITE_URL } from '@/utils/sitemap';
import MoviePickerClient from './MoviePickerClient';

const title = 'What Movie Should I Watch? — Movie Picker by Mood, Platform & Country | MovieVerse Pro';
const description =
  'Not sure what to watch tonight? Use the MovieVerse Pro movie picker to filter movies and TV shows by mood, genre, streaming platform and country (USA, UK, India, Bangladesh).';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/movie-picker` },
  robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  openGraph: {
    images: [
      {
        url: "https://www.movieversepro.xyz/og-default.svg",
        width: 1200,
        height: 630,
        alt: "MovieVerse Pro - Movie Ratings, Cast & Where to Watch",
      },
    ],
    title,
    description,
    url: `${SITE_URL}/movie-picker`,
    siteName: 'MovieVerse Pro',
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title, description },
};

const faqs = [
  {
    q: 'How does the MovieVerse Pro movie picker work?',
    a: 'Pick a mood, a genre, your country and optionally a streaming platform. The picker queries TMDB discover data for titles that are popular, well-rated and available where you are, then links each result to its full movie or TV page.',
  },
  {
    q: 'Can I filter by streaming platform?',
    a: 'Yes. Choose Netflix, Prime Video, Disney+, JioHotstar, Sky, BBC iPlayer, Zee5, Hoichoi and more. Platform availability is checked per country, because services differ between the USA, UK, India and Bangladesh.',
  },
  {
    q: 'Why do I need to choose a country?',
    a: 'Streaming rights are sold country by country. A film on Netflix in the UK may be on Prime Video in India or unavailable in Bangladesh. The country filter keeps recommendations realistic for your region.',
  },
  {
    q: 'Is the movie picker free to use?',
    a: 'Completely free. No account or sign-up is required to get a recommendation.',
  },
];

export default function MoviePickerPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-3 pb-16 pt-24 sm:px-6 lg:px-8">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Movie Picker', path: '/movie-picker' },
        ])}
      />
      <JsonLd
        data={buildWebApplicationJsonLd({
          name: 'MovieVerse Pro Movie Picker',
          description,
          path: '/movie-picker',
        })}
      />
      <JsonLd data={buildFaqJsonLd(faqs)} />

      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] text-slate-400 sm:text-xs">
        <Link href="/" className="hover:text-brand-400">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-slate-200">Movie Picker</span>
      </nav>

      <header className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#1a1b24] via-[#14151c] to-[#0b0c10] p-6 shadow-2xl sm:p-10">
        <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-brand-600/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-fuchsia-600/10 blur-3xl" />
        <div className="relative z-10 max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-fuchsia-500/20 bg-fuchsia-500/10 px-2.5 py-1 text-[10px] font-bold text-fuchsia-300">
            <Sparkles className="h-3 w-3" /> Interactive movie finder
          </span>
          <h1 className="text-2xl font-black leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
            What Movie Should I Watch? — Find a Film in 10 Seconds
          </h1>
          <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
            Stop scrolling. Tell the picker your mood, your region and the platform you already pay for, and it will
            suggest movies and TV shows that actually fit. Perfect for tonight&apos;s watchlist.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white">
              <Dices className="h-3.5 w-3.5" /> Mood-based
            </span>
            <Link
              href="/where-to-watch"
              className="rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white transition-all hover:bg-white/20"
            >
              Where to watch by country
            </Link>
            <Link
              href="/upcoming-2027"
              className="rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white transition-all hover:bg-white/20"
            >
              Upcoming 2027
            </Link>
          </div>
        </div>
      </header>

      <MoviePickerClient />

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white sm:text-2xl">Movie picker — FAQ</h2>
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
        Recommendations use TMDB discover data. Streaming availability data provided by JustWatch. This product is not
        endorsed or certified by TMDB.
      </p>
    </div>
  );
}
