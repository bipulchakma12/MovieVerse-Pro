import type { Metadata } from 'next';
import Link from 'next/link';
import { Play, Film, ShieldCheck, Globe, Star, Clock, ChevronRight } from 'lucide-react';
import JsonLd from '@/components/JsonLd';
import { buildCategoryMetadata, buildCategoryBreadcrumb } from '@/utils/categorySeo';
import { SITE_URL } from '@/utils/sitemap';

const SLUG = 'legal-streaming-guide';
const CANONICAL_PATH = `/${SLUG}`;
const HEADING = 'Legal Streaming Guide — Where to Watch Movies Online';

const CONFIG: { title: string; description: string; keywords: string[] } = {
  title: 'Legal Streaming Guide — Where to Watch Movies Online | MovieVerse Pro',
  description: 'Legal movie streaming guide: authorized platforms, free ad-supported services and where to stream movies online. Watch legally on MovieVerse Pro.',
  keywords: ['where to watch movies', 'where to stream movies', 'legal free movie streaming', 'official movie streaming platforms', 'free ad-supported streaming services', 'watch movies legally online'],
};

const BREADCRUMB = buildCategoryBreadcrumb({
  breadcrumbLabel: 'Legal Streaming Guide',
  canonicalPath: CANONICAL_PATH,
  categoryHome: 'movies',
});

const COLLECTION_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: HEADING,
  description: CONFIG.description,
  url: `${SITE_URL}${CANONICAL_PATH}`,
  isPartOf: { '@type': 'WebSite', name: 'MovieVerse Pro', url: `${SITE_URL}/` },
};

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return buildCategoryMetadata({
    title: CONFIG.title,
    description: CONFIG.description,
    keywords: CONFIG.keywords,
    canonicalPath: CANONICAL_PATH,
    heading: HEADING,
    breadcrumbLabel: 'Legal Streaming Guide',
  });
}

export default function LegalStreamingGuidePage() {
  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-24 pb-16 space-y-8 sm:space-y-10 animate-fade-in">
      <JsonLd data={BREADCRUMB} />
      <JsonLd data={COLLECTION_JSON_LD} />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-400">
        <Link href="/" className="hover:text-brand-400 transition-colors">Home</Link>
        <span className="text-slate-500">/</span>
        <Link href="/trending" className="hover:text-brand-400 transition-colors">Movies</Link>
        <span className="text-slate-500">/</span>
        <span className="text-slate-200 font-semibold truncate">{HEADING}</span>
      </nav>

      {/* Hero header */}
      <header className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#1a1b24] via-[#14151c] to-[#0b0c10] p-6 sm:p-10 shadow-2xl">
        <div className="absolute -top-24 -right-16 w-72 h-72 rounded-full bg-brand-600/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-sky-600/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-brand-600/20 text-brand-300 border border-brand-500/30 text-[10px] font-black uppercase tracking-wider">
              MovieVerse Pro
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[10px] font-bold flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> Legal streaming
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight">
            {HEADING}
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            {CONFIG.description}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Link
              href="/trending"
              className="px-4 py-2 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-brand-600/30"
            >
              <Play className="w-3.5 h-3.5 fill-current" /> Browse movies
            </Link>
            <Link
              href="/collections"
              className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/10 transition-all hover:scale-105 active:scale-95"
            >
              All collections
            </Link>
          </div>
        </div>
      </header>

      {/* Intro copy */}
      <section className="rounded-2xl border border-white/10 bg-[#14151c] p-6 sm:p-8 space-y-4">
        <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-brand-400" />
          About this legal streaming guide
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          MovieVerse Pro is a movie discovery and information platform. This guide helps you understand where
          movies are legally available to stream, which services are free and ad-supported, and how to watch
          films without infringing copyright. We do not host, link to or promote pirated content, unauthorized
          downloads or unlicensed streaming servers.
        </p>
        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          All streaming availability information should be verified on the official platform before watching.
          Release windows and library catalogs vary by country and change over time.
        </p>
      </section>

      {/* How to watch legally */}
      <section className="space-y-4">
        <h2 className="text-lg sm:text-2xl font-bold text-white">How to watch movies legally</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              icon: <Play className="w-5 h-5 text-brand-400" />,
              title: 'Free ad-supported services',
              copy: 'Legal platforms that show ads in exchange for free streaming. No subscription required.',
            },
            {
              icon: <Globe className="w-5 h-5 text-cyan-400" />,
              title: 'Official streaming platforms',
              copy: 'Subscription services with licensed content libraries and official apps.',
            },
            {
              icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />,
              title: 'Digital rental and purchase',
              copy: 'Rent or buy individual titles from authorized digital storefronts.',
            },
          ].map((item, idx) => (
            <div key={idx} className="rounded-2xl border border-white/10 bg-[#14151c] p-5">
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center mb-3">
                {item.icon}
              </div>
              <h3 className="text-sm font-bold text-white">{item.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed mt-1">{item.copy}</p>
            </div>
          ))}
        </div>
      </section>

      {/* What to avoid */}
      <section className="space-y-4">
        <h2 className="text-lg sm:text-2xl font-bold text-white">What to avoid</h2>
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5">
          <p className="text-xs sm:text-sm text-rose-200 leading-relaxed">
            MovieVerse Pro does not provide, link to or endorse unauthorized streaming links, torrent sites,
            or pirated movie downloads. Watching copyrighted content through unlicensed sources may violate
            laws in your country. Always use legal, authorized platforms.
          </p>
        </div>
      </section>

      {/* Related collections */}
      <section className="space-y-4">
        <h2 className="text-lg sm:text-2xl font-bold text-white">Explore collections</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'New Movies', href: '/collections/new-movies' },
            { label: 'Free Movies', href: '/collections/free-movies' },
            { label: 'Movies 2024', href: '/collections/movies-2024' },
            { label: 'Movies 2025', href: '/collections/movies-2025' },
            { label: 'TV Shows', href: '/collections/tv-shows' },
            { label: 'All Collections', href: '/collections' },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-2xl border p-5 text-center transition-all bg-[#14151c] border-white/10 text-slate-300 hover:border-brand-500/40 hover:bg-[#191a24]"
            >
              <span className="text-xs font-bold uppercase tracking-wider text-brand-400">Browse</span>
              <span className="mt-1 block text-sm font-black text-slate-200">{item.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="space-y-4">
        <h2 className="text-lg sm:text-2xl font-bold text-white">Frequently asked questions</h2>
        <div className="rounded-2xl border border-white/10 bg-[#14151c] divide-y divide-white/5 overflow-hidden">
          {[
            {
              q: 'Is MovieVerse Pro a streaming service?',
              a: 'MovieVerse Pro is a movie discovery and information platform. It helps you find movies, read details and check where titles are available to stream.',
            },
            {
              q: 'Are the streaming links on MovieVerse Pro legal?',
              a: 'MovieVerse Pro links to third-party streaming sources. Legality depends on the source and your region. Always follow the laws that apply where you live.',
            },
            {
              q: 'Can I download movies from MovieVerse Pro?',
              a: 'No. MovieVerse Pro is a streaming service. Movies play in the browser and are not offered as downloads.',
            },
            {
              q: 'Is it free to watch movies on MovieVerse Pro?',
              a: 'Browsing the catalog is free. Streaming availability depends on the third-party source linked from each movie page.',
            },
          ].map((faq) => (
            <details key={faq.q} className="group p-4 sm:p-5">
              <summary className="cursor-pointer list-none flex items-center justify-between gap-3 text-sm font-bold text-white">
                <span>{faq.q}</span>
                <ChevronRight className="w-4 h-4 text-brand-400 group-open:rotate-90 transition-transform flex-shrink-0" />
              </summary>
              <p className="pt-2.5 text-xs sm:text-sm text-slate-400 leading-relaxed">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
