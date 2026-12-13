'use client';

import React, { useState, useEffect } from 'react';
import { Star, Clock, Calendar, Bookmark, Heart, Play } from 'lucide-react';
import { isItemInFavorites, toggleItemFavorite, isItemInWatchLater, toggleItemWatchLater } from '@/utils/userLists';
import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import WhereToWatchPanel, { type ProvidersByCountry } from '@/components/WhereToWatchPanel';
import { genreCollectionHref } from '@/data/collectionLinks';
import { buildMediaHeading } from '@/utils/programmaticSeo';

export default function MovieDetailsPage({
  movie,
  params,
  providers,
}: {
  movie: any;
  params: { id: string };
  providers?: ProvidersByCountry;
}) {
  const [isFavorite, setIsFavorite] = useState(false);
  const [isWatchLater, setIsWatchLater] = useState(false);
  const [favLoading, setFavLoading] = useState(false);
  const [wlLoading, setWlLoading] = useState(false);

  useEffect(() => {
    if (movie) checkUserLists(movie);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  const checkUserLists = (movieObj: any) => {
    if (!movieObj) return;
    const movieId = String(movieObj._id || movieObj.tmdbId);
    setIsFavorite(isItemInFavorites(movieId));
    setIsWatchLater(isItemInWatchLater(movieId));
  };

  const handleToggleFavorite = () => {
    if (!movie) return;
    setFavLoading(true);
    const newState = toggleItemFavorite({
      _id: String(movie._id || movie.tmdbId),
      tmdbId: String(movie.tmdbId || movie._id),
      title: movie.title,
      slug: movie.slug || String(movie._id),
      posterUrl: movie.posterUrl,
      releaseYear: movie.releaseYear || 2024,
      runtimeMinutes: movie.runtimeMinutes || 120,
      ratingAverage: movie.ratingAverage || 8.0,
      type: 'movie',
      genres: movie.genres,
    });
    setIsFavorite(newState);
    setTimeout(() => setFavLoading(false), 200);
  };

  const handleToggleWatchLater = () => {
    if (!movie) return;
    setWlLoading(true);
    const newState = toggleItemWatchLater({
      _id: String(movie._id || movie.tmdbId),
      tmdbId: String(movie.tmdbId || movie._id),
      title: movie.title,
      slug: movie.slug || String(movie._id),
      posterUrl: movie.posterUrl,
      releaseYear: movie.releaseYear || 2024,
      runtimeMinutes: movie.runtimeMinutes || 120,
      ratingAverage: movie.ratingAverage || 8.0,
      type: 'movie',
      genres: movie.genres,
    });
    setIsWatchLater(newState);
    setTimeout(() => setWlLoading(false), 200);
  };

  const canonicalSlug = movie.slug || params.id;
  const movieUrl = `https://www.movieversepro.xyz/movie/${canonicalSlug}`;
  const movieImage = movie.bannerUrl || movie.posterUrl || '';
  const movieYear = movie.releaseYear || 2026;
  const movieRuntime = Number(movie.runtimeMinutes) || 0;
  const movieGenres = (Array.isArray(movie.genres) ? movie.genres : [])
    .map((g: any) => (typeof g === 'string' ? g : g?.name))
    .filter(Boolean);
  const ratingAvg = Number(movie.ratingAverage) || 0;
  const ratingCount = Number(movie.ratingCount) || 0;
  const credits = (movie as any).credits || {};
  const directors = Array.isArray(credits.crew)
    ? credits.crew
        .filter((c: any) => c.job === 'Director')
        .map((c: any) => c.name)
        .filter(Boolean)
    : [];
  const cast = Array.isArray(credits.cast)
    ? credits.cast.slice(0, 5).map((c: any) => c.name).filter(Boolean)
    : [];

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Movie',
    name: movie.title,
    description: movie.storyline || movie.overview || `Watch ${movie.title} online in HD on MovieVerse Pro.`,
    image: [movie.posterUrl, movie.bannerUrl].filter(Boolean),
    url: movieUrl,
    ...(movie.releaseDate ? { datePublished: movie.releaseDate } : {}),
    genre: movieGenres,
    ...(directors.length > 0
      ? {
          director: directors.map((name: string) => ({ '@type': 'Person', name })),
        }
      : {}),
    ...(cast.length > 0
      ? {
          actor: cast.map((name: string) => ({ '@type': 'Person', name })),
        }
      : {}),
    ...(ratingAvg > 0 && ratingCount > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: ratingAvg,
            bestRating: 10,
            worstRating: 1,
            ratingCount: ratingCount,
          },
        }
      : {}),
    ...(movieRuntime > 0 ? { duration: `PT${movieRuntime}M` } : {}),
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `Where can I watch ${movie.title} online?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Check the Where to Watch section for official streaming, rent and buy options in the USA, UK, India and Bangladesh. Availability can change by region and over time.`,
        },
      },
      {
        '@type': 'Question',
        name: `When was ${movie.title} released?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: movie.releaseDate
            ? `${movie.title} was released on ${movie.releaseDate}.`
            : `${movie.title} was released in ${movieYear}.`,
        },
      },
      {
        '@type': 'Question',
        name: `Who stars in ${movie.title}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text:
            cast.length > 0
              ? `${movie.title} stars ${cast.join(', ')}.`
              : `Cast information for ${movie.title} is listed on this page.`,
        },
      },
    ],
  };

  const genreNames = Array.isArray(movie.genres)
    ? movie.genres.map((g: any) => (typeof g === 'string' ? g : g.name))
    : ['Action', 'Sci-Fi'];

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.movieversepro.xyz/' },
      { '@type': 'ListItem', position: 2, name: 'Movies', item: 'https://www.movieversepro.xyz/trending' },
      { '@type': 'ListItem', position: 3, name: movie.title, item: movieUrl },
    ],
  };

  return (
    <main>
      <article className="pb-20 space-y-12 animate-fade-in">
      {/* SEO: structured data for this movie page (canonical is set in generateMetadata) */}
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={faqJsonLd} />


      {/* CineB-Style Cinematic Movie Hero Details Header */}
      <section className="relative w-full min-h-[560px] lg:min-h-[620px] bg-slate-950 overflow-hidden select-none">
        
        {/* Full-Width Backdrop with Gentle CineB Lighting */}
        <div className="absolute inset-0 z-0">
          <img
            src={movie.bannerUrl || movie.posterUrl}
            alt={`${movie.title} (${movieYear}) Scene Backdrop`}
            width={1280}
            height={720}
            className="w-full h-full object-cover object-center opacity-70 scale-105"
          />
          {/* Gradients */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/75 to-black/30 md:to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#0b0c10] via-[#0b0c10]/60 to-transparent" />
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/80 to-transparent" />
        </div>

        {/* Main Details Presentation (Exact CineB Layout) */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-12 flex flex-col md:flex-row gap-8 lg:gap-12 items-start">
          
          {/* Left Poster Card */}
          <div className="w-48 sm:w-60 md:w-72 flex-shrink-0 mx-auto md:mx-0">
            <div className="relative aspect-[2/3] rounded-2xl overflow-hidden bg-slate-900 shadow-2xl border-2 border-white/10 ring-1 ring-white/20">
              <img
                src={movie.posterUrl}
                alt={`${movie.title} (${movieYear}) Movie Poster`}
                width={270}
                height={405}
                sizes="(max-width: 640px) 200px, (max-width: 1024px) 270px, 200px"
                className="w-full h-full object-cover"
                loading="eager"
                fetchPriority="high"
              />
              <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#00e054] text-black font-black text-xs shadow-md">
                HD
              </div>
            </div>
          </div>

          {/* Right Movie Info Column */}
          <div className="flex-1 space-y-4 text-white">
            
            {/* Title */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight drop-shadow-md">
              {buildMediaHeading(movie.title, movieYear)}
            </h1>

            {/* Tagline in Gold Italics */}
            <p className="text-[#f5c518] italic font-semibold text-sm sm:text-base">
              "{movie.tagline || movie.storyline?.slice(0, 70) || 'Stream the full blockbuster movie in HD.'}"
            </p>

            {/* Meta Icons Row */}
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm font-semibold pt-1">
              <span className="flex items-center gap-1.5 text-[#f5c518] font-black">
                <Star className="w-4 h-4 fill-[#f5c518]" /> {movie.ratingAverage || 8.2}
              </span>
              <span className="flex items-center gap-1.5 text-slate-300">
                <Calendar className="w-4 h-4 text-slate-400" /> {movie.releaseYear || 2026}
              </span>
              <span className="flex items-center gap-1.5 text-slate-300">
                <Clock className="w-4 h-4 text-slate-400" /> {movie.runtimeMinutes || 120} min
              </span>
              <span className="text-slate-300">
                {movie.country || 'United States'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-800/80 border border-slate-700 text-[11px] text-slate-300">
                Movie
              </span>
            </div>

            {/* HD Badge Pill */}
            <div>
              <span className="inline-block px-3 py-0.5 rounded-full bg-[#00e054] text-black font-black text-xs shadow">
                HD
              </span>
            </div>

            {/* Big Yellow "▶ Watch Now" Button & Action Controls */}
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link
                href={`/watch/movie/${params.id}`}
                title={`Watch ${movie.title} (${movieYear}) Full Movie Online HD`}
                aria-label={`Watch ${movie.title} (${movieYear}) Full Movie Online HD`}
                className="px-8 py-3.5 rounded-full bg-[#ffd233] hover:bg-[#ffca1a] text-black font-black text-sm sm:text-base flex items-center gap-2.5 shadow-xl shadow-[#ffd233]/20 hover:scale-105 active:scale-95 transition-all"
              >
                <Play className="w-5 h-5 fill-current" /> Watch Now
              </Link>

              <button
                onClick={handleToggleFavorite}
                className={`p-3.5 rounded-full border transition-all flex items-center gap-2 text-xs font-bold ${
                  isFavorite
                    ? 'bg-rose-600 border-rose-500 text-white shadow-lg shadow-rose-600/30'
                    : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
                title="Add to Favorites"
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                <span>{isFavorite ? 'Favorited' : 'Favorite'}</span>
              </button>

              <button
                onClick={handleToggleWatchLater}
                className={`p-3.5 rounded-full border transition-all flex items-center gap-2 text-xs font-bold ${
                  isWatchLater
                    ? 'bg-sky-600 border-sky-500 text-white shadow-lg shadow-sky-600/30'
                    : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
                title="Watch Later"
              >
                <Bookmark className={`w-4 h-4 ${isWatchLater ? 'fill-current' : ''}`} />
                <span>{isWatchLater ? 'In Watchlist' : 'Watch Later'}</span>
              </button>
            </div>

            {/* Overview Section */}
            <div className="pt-4 space-y-2 border-t border-white/10 mt-6 max-w-4xl">
              <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                Overview
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {movie.storyline || movie.overview || 'No overview available for this movie.'}
              </p>

              {/* Genres & Details Meta */}
              <div className="pt-3 flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-400 font-semibold mr-1">Genres:</span>
                {genreNames.filter(Boolean).map((g: string) => {
                  const href = genreCollectionHref(g);
                  return href ? (
                    <Link
                      key={g}
                      href={href}
                      title={`Browse ${g} movies`}
                      aria-label={`Browse ${g} movies`}
                      className="px-3 py-1 rounded-xl text-xs font-semibold bg-white/10 border border-white/10 text-slate-200 hover:text-white hover:border-brand-500/50 hover:bg-brand-500/20 transition-all"
                    >
                      {g}
                    </Link>
                  ) : (
                    <span
                      key={g}
                      className="px-3 py-1 rounded-xl text-xs font-semibold bg-white/10 border border-white/10 text-slate-200"
                    >
                      {g}
                    </span>
                  );
                })}
              </div>
            </div>

          </div>
        </div>
      </section>

      <WhereToWatchPanel title={movie.title} canonicalSlug={canonicalSlug} mediaType="movie" providers={providers} />

      {/* Visible FAQ — mirrors the FAQPage JSON-LD */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-xl sm:text-2xl font-black text-white">Frequently asked questions</h2>
        <div className="mt-3 divide-y divide-white/5 overflow-hidden rounded-2xl border border-white/10 bg-[#14151c]">
          <details className="group p-4 sm:p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-white">
              Where can I watch {movie.title} online?
              <span className="text-brand-400 transition-transform group-open:rotate-90">›</span>
            </summary>
            <p className="pt-2 text-xs sm:text-sm leading-relaxed text-slate-400">
              Use the country tabs above to compare official streaming, rent and buy options. Availability differs by
              region and can change over time.
            </p>
          </details>
          <details className="group p-4 sm:p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-white">
              When was {movie.title} released?
              <span className="text-brand-400 transition-transform group-open:rotate-90">›</span>
            </summary>
            <p className="pt-2 text-xs sm:text-sm leading-relaxed text-slate-400">
              {movie.releaseDate
                ? `${movie.title} was released on ${movie.releaseDate}.`
                : `${movie.title} was released in ${movieYear}.`}
            </p>
          </details>
          <details className="group p-4 sm:p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-white">
              Who stars in {movie.title}?
              <span className="text-brand-400 transition-transform group-open:rotate-90">›</span>
            </summary>
            <p className="pt-2 text-xs sm:text-sm leading-relaxed text-slate-400">
              {cast.length > 0
                ? `${movie.title} stars ${cast.join(', ')}.`
                : `Cast information for ${movie.title} is listed on this page.`}
            </p>
          </details>
        </div>
      </section>

      </article>
    </main>
  );
}
