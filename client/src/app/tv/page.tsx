'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Tv, Search, Filter, Star, Calendar, Layers, Loader2, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import JsonLd from '@/components/JsonLd';
import { SITE_URL } from '@/utils/sitemap';

interface TvShowItem {
  _id: string;
  tmdbId: string;
  name: string;
  slug: string;
  posterUrl: string;
  bannerUrl?: string;
  ratingAverage: number;
  vote_average?: number;
  vote_count?: number;
  firstAirYear: number;
  numberOfSeasons?: number;
  storyline?: string;
  genres?: any[];
}

export default function TvShowsPage() {
  const [tvShows, setTvShows] = useState<TvShowItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const genres = ['all', 'Action', 'Drama', 'Sci-Fi', 'Animation', 'Comedy', 'Crime', 'Mystery'];

  useEffect(() => {
    setCurrentPage(1);
    fetchTvShows(1);
  }, [selectedGenre, searchTerm]);

  const fetchTvShows = async (pageNum = currentPage) => {
    try {
      setLoading(true);
      const { fetchTMDBPopularTvShows } = await import('@/utils/tmdbClient');
      
      const queryParams = new URLSearchParams();
      if (searchTerm) queryParams.append('search', searchTerm);
      if (selectedGenre !== 'all') queryParams.append('genre', selectedGenre.toLowerCase());
      queryParams.append('page', pageNum.toString());
      queryParams.append('limit', '100');

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 600);

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      const backendPromise = fetch(`${apiUrl}/tv?${queryParams.toString()}`, { signal: controller.signal })
        .then(r => r.ok ? r.json() : null)
        .catch(() => null);

      const tmdbPromise = fetchTMDBPopularTvShows(pageNum, selectedGenre, searchTerm);

      const [backendRes, tmdbData] = await Promise.all([
        backendPromise.finally(() => clearTimeout(timeoutId)),
        tmdbPromise
      ]);

      if (backendRes?.success && Array.isArray(backendRes?.data) && backendRes.data.length > 0) {
        setTvShows(backendRes.data);
        setTotalPages(backendRes.pages || 1);
        setTotalCount(backendRes.total || backendRes.data.length);
      } else {
        setTvShows(tmdbData);
        setTotalPages(500);
        setTotalCount(50000);
      }
    } catch (error) {
      console.error('Failed to fetch TV shows:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      fetchTvShows(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 space-y-8 animate-fade-in">
      {/* Dynamic Rich Structured Data — CollectionPage + ItemList + TVSeries + BreadcrumbList */}
      {tvShows.length > 0 && (
        <>
          <JsonLd
            data={{
              '@context': 'https://schema.org',
              '@type': ['CollectionPage', 'ItemList'],
              name: 'Popular TV Shows & Web Series 2026',
              url: 'https://www.movieversepro.xyz/tv',
              numberOfItems: tvShows.length,
              itemListElement: tvShows.slice(0, 20).map((show, idx) => {
                const showName = show.name;
                const firstAirYear = show.firstAirYear || 2024;
                const itemEntity: Record<string, unknown> = {
                  '@type': 'TVSeries',
                  name: showName,
                  ...(show.posterUrl ? { image: show.posterUrl } : {}),
                  ...(show.firstAirYear ? { datePublished: String(show.firstAirYear) } : {}),
                };
                if (show.vote_average != null && show.vote_average > 0 && show.vote_count != null && show.vote_count > 0) {
                  itemEntity.aggregateRating = {
                    '@type': 'AggregateRating',
                    ratingValue: String(show.vote_average),
                    bestRating: '10',
                    ratingCount: show.vote_count,
                  };
                }
                return {
                  '@type': 'ListItem',
                  position: idx + 1,
                  url: `https://www.movieversepro.xyz/tv/${show.slug || show._id}`,
                  item: itemEntity,
                };
              }),
            }}
          />
          <JsonLd
            data={{
              '@context': 'https://schema.org',
              '@type': 'BreadcrumbList',
              itemListElement: [
                {
                  '@type': 'ListItem',
                  position: 1,
                  name: 'Home',
                  item: 'https://www.movieversepro.xyz/',
                },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: 'TV Shows',
                  item: 'https://www.movieversepro.xyz/tv',
                },
              ],
            }}
          />
        </>
      )}

      {/* Page Title */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-dark-border pb-4">
        <div>
          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white flex items-center gap-2.5">
            <Tv className="w-7 h-7 sm:w-8 sm:h-8 text-sky-500" /> TV Shows & Web Series 2026
          </h1>
        </div>

        {/* Search Bar */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <input
              type="text"
              placeholder="Search any TV series or TMDB ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-full bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
          </div>
        </div>
      </div>

      {/* Editorial intro for SEO and NLP topical relevance — visible, non-breaking */}
      <p className="mt-4 sm:mt-6 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
        Watch TV shows online in HD on MovieVerse Pro. Stream popular series 2026 and HD web series updated daily with top-rated episodes and trending dramas.
      </p>

      {/* Genre Pills with Left-to-Right Background Sweep Animation */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-3 scrollbar-none">
        {genres.map((g) => {
          const isActive = selectedGenre.toLowerCase() === g.toLowerCase();

          return (
            <button
              key={g}
              onClick={() => setSelectedGenre(g)}
              className={`relative overflow-hidden group px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-300 transform hover:scale-105 active:scale-95 ${
                isActive
                  ? 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white shadow-lg shadow-sky-500/30 font-black scale-105'
                  : 'bg-white dark:bg-dark-card text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-dark-border hover:border-sky-500/50 hover:shadow-md hover:shadow-sky-500/10'
              }`}
            >
              {/* Left-to-Right Sky/Indigo Sweep */}
              {!isActive && (
                <span className="absolute inset-0 bg-gradient-to-r from-sky-500 via-indigo-500 to-sky-400 opacity-90 -translate-x-full group-hover:translate-x-0 transition-transform duration-400 ease-out" />
              )}

              {/* Pill Text Content */}
              <span className={`relative z-10 flex items-center gap-1.5 transition-colors duration-300 ${!isActive ? 'group-hover:text-white font-semibold' : ''}`}>
                {g === 'all' ? 'All Genres' : g}
              </span>
            </button>
          );
        })}
      </div>

      {/* TV Series Grid with User-Friendly Neon Orbital Spinner */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-28 select-none animate-fade-in">
          <div className="relative w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center">
            {/* Outer glowing pulsing ring */}
            <div className="absolute inset-0 rounded-full border-2 border-sky-500/30 animate-ping opacity-60" />
            
            {/* Main fast rotating gradient ring */}
            <div className="absolute inset-0 rounded-full border-3 sm:border-4 border-t-sky-500 border-r-indigo-500 border-b-transparent border-l-transparent animate-spin duration-700 shadow-lg shadow-sky-500/30" />
            
            {/* Inner counter-rotating neon ring */}
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 sm:border-3 border-r-emerald-400 border-b-sky-400 border-t-transparent border-l-transparent animate-spin duration-500" />
            
            {/* Center glowing TV Icon */}
            <div className="absolute flex items-center justify-center text-sky-400 animate-pulse">
              <Tv className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
          </div>
        </div>
      ) : (
        <section aria-label="TV Shows List">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {tvShows.map((show, showIndex) => (
              <article key={show._id}>
                <Link
                  href={`/tv/${show.slug || show._id}`}
                  title={`Watch ${show.name} (${show.firstAirYear || 2024}) TV Series Online HD`}
                  aria-label={`Watch ${show.name} (${show.firstAirYear || 2024}) TV Series Online HD`}
                  className="group flex flex-col space-y-3"
                >
              <div className="relative aspect-[2/3] rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-dark-border shadow-md group-hover:border-sky-500 transition-all duration-300">
                <img
                  src={show.posterUrl ? show.posterUrl.replace('/original/', '/w342/') : 'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?auto=format&fit=crop&w=342&q=80'}
                  alt={`${show.name} (${show.firstAirYear || 2024}) Official TV Series Poster`}
                  width={342}
                  height={513}
                  loading={showIndex < 6 ? 'eager' : 'lazy'}
                  fetchPriority={showIndex < 6 ? 'high' : 'low'}
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                
                {/* TV Show Badge */}
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-sky-600/90 backdrop-blur-md text-[10px] font-bold text-white uppercase tracking-wider flex items-center gap-1">
                  <Tv className="w-2.5 h-2.5" /> TV Series
                </div>

                {/* Rating Badge */}
                <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/80 backdrop-blur-md text-[10px] font-bold text-amber-400 flex items-center gap-1">
                  <Star className="w-3 h-3 fill-amber-400" /> {show.ratingAverage}
                </div>
              </div>

              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm line-clamp-1 group-hover:text-sky-500 transition-colors">
                  {show.name}
                </h3>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mt-1">
                  <span>{show.firstAirYear || 2024}</span>
                  <span className="flex items-center gap-1 text-[11px]">
                    <Layers className="w-3 h-3 text-sky-400" /> {show.numberOfSeasons || 1} Season{(show.numberOfSeasons || 1) > 1 ? 's' : ''}
                  </span>
                </div>
              </div>
            </Link>
            </article>
          ))}
        </div>
      </section>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-6 border-t border-slate-200 dark:border-dark-border">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </button>

          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
            Page <strong className="text-sky-400">{currentPage}</strong> of {totalPages}
          </span>

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white shadow-md shadow-sky-600/20 disabled:opacity-50 flex items-center gap-1"
          >
            Next Page <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {!loading && tvShows.length === 0 && (
        <div className="text-center py-16 text-slate-500 dark:text-slate-400 text-sm">
          No TV shows found matching your search criteria.
        </div>
      )}

    </main>
  );
}
