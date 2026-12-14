import type { Metadata } from 'next';
import Link from 'next/link';
import { CalendarClock, ChevronRight, Film, Sparkles, Star } from 'lucide-react';

import JsonLd from '@/components/JsonLd';
import { UPCOMING_2027 } from '@/data/upcoming2027';
import { buildBreadcrumbJsonLd, buildCollectionPageJsonLd, buildFaqJsonLd } from '@/utils/programmaticSeo';
import { SITE_URL } from '@/utils/sitemap';

const title = 'Upcoming Movies 2027 — Expected Release Dates, Cast & Where to Watch | MovieVerse Pro';
const description =
  'Track the biggest upcoming movies of 2027, including Avengers: Secret Wars, Spider-Man: Beyond the Spider-Verse, Shrek 5, The Batman Part II and Frozen 3. Expected release dates, cast and where to watch.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/upcoming-2027` },
  robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  openGraph: { title, description, url: `${SITE_URL}/upcoming-2027`, siteName: 'MovieVerse Pro', type: 'website', images: [{ url: "https://www.movieversepro.xyz/og-default.svg", width: 1200, height: 630, alt: "MovieVerse Pro - Movie Ratings, Cast & Where to Watch" }] },
  twitter: { card: 'summary_large_image', title, description },
};

const faqs = [
  {
    q: 'What are the biggest upcoming movies in 2027?',
    a: 'Avengers: Secret Wars, Spider-Man: Beyond the Spider-Verse, Shrek 5, The Batman Part II and Frozen 3 are among the most anticipated 2027 releases tracked on MovieVerse Pro.',
  },
  {
    q: 'Are the 2027 release dates confirmed?',
    a: 'Most are not final. Every date on this site is labelled "Expected Release Date" unless a studio has officially locked it. Dates can move, sometimes by several months.',
  },
  {
    q: 'When will 2027 movies be available to stream?',
    a: 'Streaming usually follows the theatrical and digital windows. Where-to-watch pages for the USA, UK, India and Bangladesh will be updated as soon as providers are announced.',
  },
  {
    q: 'How can I be notified when a 2027 movie releases?',
    a: 'Bookmark the movie page and check the release radar. MovieVerse Pro updates automatically from TMDB as new dates, trailers and cast information are published.',
  },
];

export default function Upcoming2027HubPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-3 pb-16 pt-24 sm:px-6 lg:px-8">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Upcoming Movies', path: '/upcoming-movies' },
          { name: 'Upcoming 2027', path: '/upcoming-2027' },
        ])}
      />
      <JsonLd
        data={buildCollectionPageJsonLd({
          name: 'Upcoming Movies 2027',
          description,
          path: '/upcoming-2027',
          items: UPCOMING_2027.map((item) => ({
            title: `${item.title} (2027)`,
            href: `/upcoming-2027/${item.slug}`,
          })),
        })}
      />
      <JsonLd data={buildFaqJsonLd(faqs)} />

      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] text-slate-400 sm:text-xs">
        <Link href="/" className="hover:text-brand-400">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/upcoming-movies" className="hover:text-brand-400">Upcoming Movies</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-slate-200">2027</span>
      </nav>

      <header className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#1a1b24] via-[#14151c] to-[#0b0c10] p-6 shadow-2xl sm:p-10">
        <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-brand-600/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-sky-600/10 blur-3xl" />
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-brand-500/30 bg-brand-600/20 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-brand-300">
              2027 release radar
            </span>
            <span className="flex items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-[10px] font-bold text-amber-300">
              <CalendarClock className="h-3 w-3" /> Dates are expected, not confirmed
            </span>
          </div>
          <h1 className="text-2xl font-black leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
            Upcoming Movies 2027 — Expected Release Dates, Cast &amp; Where to Watch
          </h1>
          <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
            The 2027 slate is already stacked. Track every expected release date, confirmed cast member and streaming
            update for Avengers: Secret Wars, Spider-Man: Beyond the Spider-Verse, Shrek 5 and more.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href="/upcoming-movies"
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-4 py-2 text-xs font-bold text-white transition-all hover:scale-105 hover:bg-brand-700"
            >
              <Film className="h-3.5 w-3.5" /> 2026/2027 release radar
            </Link>
            <Link
              href="/where-to-watch"
              className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-bold text-white transition-all hover:bg-white/20"
            >
              Where to watch by country
            </Link>
          </div>
        </div>
      </header>

      <section className="space-y-4">
        <div className="flex items-end justify-between border-b border-white/10 pb-3">
          <h2 className="text-lg font-bold text-white sm:text-2xl">Most anticipated 2027 movies</h2>
          <span className="text-[11px] text-slate-500">{UPCOMING_2027.length} titles</span>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {UPCOMING_2027.map((item) => (
            <article
              key={item.slug}
              className="group rounded-2xl border border-white/10 bg-[#14151c] p-5 transition-all hover:border-brand-500/40 hover:bg-[#191a24] sm:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                  Expected
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  {item.franchise}
                </span>
              </div>
              <h3 className="mt-3 text-xl font-black text-white group-hover:text-brand-300">
                <Link href={`/upcoming-2027/${item.slug}`}>{item.title} (2027)</Link>
              </h3>
              <p className="mt-1 text-xs font-semibold text-brand-300">{item.expectedDate}</p>
              <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-400 sm:text-sm">{item.synopsis}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {item.genres.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-semibold text-slate-300"
                  >
                    {genre}
                  </span>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                <span className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Star className="h-3.5 w-3.5 text-amber-400" /> {item.studio}
                </span>
                <Link
                  href={`/upcoming-2027/${item.slug}`}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-300 hover:text-white"
                >
                  Release details <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white sm:text-2xl">2027 release dates — FAQ</h2>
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

      <section className="rounded-2xl border border-white/10 bg-[#14151c] p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-white">
          <Sparkles className="h-4 w-4 text-brand-400" /> Also tracking
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            { label: 'The Odyssey', href: '/collections/the-odyssey' },
            { label: 'Avengers: Doomsday', href: '/collections/avengers-doomsday' },
            { label: 'Spider-Man: Brand New Day', href: '/collections/spider-man-brand-new-day' },
            { label: 'Toy Story 5', href: '/collections/toy-story-5' },
            { label: 'Ramayana: Part 1', href: '/collections/ramayana-part-1' },
            { label: 'Dhurandhar: The Revenge', href: '/collections/dhurandhar-the-revenge' },
            { label: 'Jailer 2', href: '/collections/jailer-2' },
            { label: 'Khalnayok', href: '/collections/khalnayok' },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-semibold text-slate-300 transition-all hover:border-brand-500/40 hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
