'use client';

import React, { useState, useEffect } from 'react';
import { Film, ChevronLeft, ChevronRight } from 'lucide-react';
import { MovieItem } from '@/components/MovieCard';
import { MediaPosterCard } from '@/components/MediaPosterCard';
import { FaqSection } from '@/components/FaqSection';
import JsonLd from '@/components/JsonLd';

const TRENDING_FAQS = [
  {
    question: 'What are the most popular movies right now?',
    answer:
      'This page lists the most popular movies right now, ranked by live audience ratings and current buzz. The order updates automatically as new releases gain attention, so the top spots always reflect what people are watching today.',
  },
  {
    question: 'How often is the most popular movies list updated?',
    answer:
      'The list refreshes several times a day from TMDB data. Ratings, vote counts and the ranking itself change as new votes come in, so reloading the page usually shows a fresh order.',
  },
  {
    question: 'Where can I watch these top movies 2026 online?',
    answer:
      'Open any poster to see the full movie page, including cast, runtime and where to watch. We list legal streaming, rent and buy options for the USA, UK, India and Bangladesh.',
  },
];

export default function MoviesPage() {
  const [movies, setMovies] = useState<MovieItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const genres = ['all', 'Action', 'Sci-Fi', 'Drama', 'Thriller', 'Adventure', 'Animation', 'Crime'];

  useEffect(() => {
    setCurrentPage(1);
    fetchMovies(1);
  }, [selectedGenre]);

  const fetchMovies = async (pageNum = currentPage) => {
    try {
      setLoading(true);
      const { fetchTMDBPopularMovies } = await import('@/utils/tmdbClient');
      
      const queryParams = new URLSearchParams();
      if (selectedGenre !== 'all') queryParams.append('genre', selectedGenre.toLowerCase());
      queryParams.append('page', pageNum.toString());
      queryParams.append('limit', '100');

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 600);

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      const backendPromise = fetch(`${apiUrl}/movies?${queryParams.toString()}`, { signal: controller.signal })
        .then(r => r.ok ? r.json() : null)
        .catch(() => null);

      const tmdbPromise = fetchTMDBPopularMovies(pageNum, selectedGenre, '');

      const [backendRes, tmdbData] = await Promise.all([
        backendPromise.finally(() => clearTimeout(timeoutId)),
        tmdbPromise
      ]);

      if (backendRes?.success && Array.isArray(backendRes?.data) && backendRes.data.length > 0) {
        setMovies(backendRes.data);
        setTotalPages(backendRes.pages || 1);
        setTotalCount(backendRes.total || backendRes.data.length);
      } else {
        setMovies(tmdbData);
        setTotalPages(500);
        setTotalCount(50000);
      }
    } catch (error) {
      console.error('Failed to fetch live movies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      fetchMovies(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-24 pb-12 space-y-6 sm:space-y-8 animate-fade-in select-none">
      {/* Dynamic Rich Structured Data — CollectionPage + ItemList + Movie + BreadcrumbList */}
      {movies.length > 0 && (
        <>
          <JsonLd
            data={{
              '@context': 'https://schema.org',
              '@type': ['CollectionPage', 'ItemList'],
              name: 'Trending Movies 2026',
              url: 'https://www.movieversepro.xyz/trending',
              numberOfItems: movies.length,
              itemListElement: movies.slice(0, 20).map((movie, idx) => {
                const { vote_average: va, vote_count: vc } = movie;
                return {
                  '@type': 'ListItem',
                  position: idx + 1,
                  url: `https://www.movieversepro.xyz/movie/${movie.slug || movie._id}`,
                  item: {
                    '@type': 'Movie',
                    name: movie.title,
                    image: movie.posterUrl,
                    datePublished: String(movie.releaseYear || 2024),
                    ...(va != null && va > 0 && vc != null && vc > 0
                      ? {
                          aggregateRating: {
                            '@type': 'AggregateRating',
                            ratingValue: String(va),
                            bestRating: '10',
                            ratingCount: vc,
                          },
                        }
                      : {}),
                  },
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
                  name: 'Trending Movies',
                  item: 'https://www.movieversepro.xyz/trending',
                },
              ],
            }}
          />
        </>
      )}

      {/* Title Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h1 className="text-2xl sm:text-4xl font-black text-white flex items-center gap-2.5">
            <Film className="w-7 h-7 sm:w-8 sm:h-8 text-rose-500 fill-rose-500/20" /> Most Popular Movies 2026 — Trending Now, Ratings &amp; Where to Watch
          </h1>
        </div>

      </div>

      {/* Editorial intro for SEO and NLP topical relevance — visible, non-breaking */}
      <p className="mt-4 sm:mt-6 text-sm sm:text-base text-slate-300 dark:text-slate-400 max-w-2xl">
        Discover the top trending movies 2026 in HD on MovieVerse Pro. Our collection of popular HD movies is updated daily with the latest viral hits and box-office sensations. If you are wondering what to watch tonight, this most popular movies list ranks every title by real audience ratings and current buzz, so the biggest releases always appear first. Filter by genre, then open any poster for cast, trailers, runtime and where to watch online.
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
                  ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-lg shadow-rose-600/30 font-black scale-105'
                  : 'bg-white/5 text-slate-300 border border-white/10 hover:border-rose-500/50 hover:shadow-md hover:shadow-rose-500/10'
              }`}
            >
              {/* Left-to-Right Rose/Pink Sweep Animation */}
              {!isActive && (
                <span className="absolute inset-0 bg-gradient-to-r from-rose-600 via-pink-600 to-rose-500 opacity-90 -translate-x-full group-hover:translate-x-0 transition-transform duration-400 ease-out" />
              )}

              {/* Pill Text Content */}
              <span className={`relative z-10 flex items-center gap-1.5 transition-colors duration-300 ${!isActive ? 'group-hover:text-white font-semibold' : ''}`}>
                {g === 'all' ? 'All Genres' : g}
              </span>
            </button>
          );
        })}
      </div>

      {/* Movie Grid */}
      <div>
        <section aria-label="Trending Movies List">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-28 select-none animate-fade-in">
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center">
                {/* Outer glowing pulsing ring */}
                <div className="absolute inset-0 rounded-full border-2 border-rose-500/30 animate-ping opacity-60" />
                
                {/* Main fast rotating gradient ring */}
                <div className="absolute inset-0 rounded-full border-3 sm:border-4 border-t-rose-500 border-r-pink-500 border-b-transparent border-l-transparent animate-spin duration-700 shadow-lg shadow-rose-500/30" />
                
                {/* Inner counter-rotating neon ring */}
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 sm:border-3 border-r-amber-400 border-b-rose-400 border-t-transparent border-l-transparent animate-spin duration-500" />
                
                {/* Center glowing Film Icon */}
                <div className="absolute flex items-center justify-center text-rose-500 animate-pulse">
                  <Film className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-5">
              {movies.map((movie, index) => (
                <article key={movie._id || movie.slug} className="h-full">
                  <MediaPosterCard
                    href={`/movie/${movie.slug || movie._id}`}
                    title={movie.title}
                    posterUrl={movie.posterUrl}
                    rating={movie.ratingAverage}
                    year={movie.releaseYear || 2024}
                    meta={
                      movie.runtimeMinutes
                        ? `${movie.runtimeMinutes} min`
                        : null
                    }
                    type="movie"
                    linkTitle={`Watch ${movie.title} (${movie.releaseYear || 2024}) HD Movie Online`}
                    ariaLabel={`Watch ${movie.title} (${movie.releaseYear || 2024}) HD Movie Online`}
                    eager={index < 6}
                  />
                </article>
              ))}
            </div>
      )}
      </section>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-6 border-t border-white/10">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-white/5 border border-white/10 text-slate-300 hover:bg-white/15 disabled:opacity-50 flex items-center gap-1 transition-all"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </button>

          <span className="text-xs font-bold text-slate-400">
            Page <strong className="text-rose-500">{currentPage}</strong> of {totalPages}
          </span>

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white font-extrabold shadow-md shadow-rose-600/20 disabled:opacity-50 flex items-center gap-1 transition-all"
          >
            Next Page <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {!loading && movies.length === 0 && (
        <div className="text-center py-16 text-slate-400 text-sm">
          No movies found matching your search criteria.
        </div>
      )}

      <FaqSection
        id="trending-faq"
        heading="Most popular movies — frequently asked questions"
        items={TRENDING_FAQS}
      />

    </div>
  );
}
