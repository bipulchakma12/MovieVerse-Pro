'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Star, Play, ChevronLeft, ChevronRight } from 'lucide-react';
import { MovieItem } from '@/components/MovieCard';

export default function TopImdbPage() {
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
      const { fetchTMDBTopRatedMovies } = await import('@/utils/tmdbClient');

      const data = await fetchTMDBTopRatedMovies(1, '', '');
      const result = (data as any)?.results || [];

      setMovies((prev) => {
        // Avoid duplicate entries if refetching same page
        if (pageNum === 1) return result.map((m: any) => ({ ...m, _id: String(m.id) }));
        return [...prev, ...result].map((m: any) => ({ ...m, _id: String(m.id) }));
      });

      setTotalPages((data as any)?.total_pages || 1);
      setTotalCount((data as any)?.total_count || result.length);
    } catch (error) {
      console.error('Failed to fetch top IMDb movies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenreChange = (genre: string) => {
    setSelectedGenre(genre);
    setCurrentPage(1);
    fetchMovies(1);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <nav className="bg-slate-800 px-4 py-3 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Star className="w-5 h-5 fill-amber-400" />
            <span className="text-xl font-black">Top IMDb</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <select
              onChange={(e) => handleGenreChange(e.target.value)}
              className="bg-slate-700 px-3 py-1 rounded text-slate-100"
            >
              <option value="all">All Genres</option>
              {genres.map((genre) => (
                <option key={genre} value={genre}>
                  {genre}
                </option>
              ))}
            </select>
          </div>
        </div>
      </nav>

      <main className="py-8">
        {loading ? (
          <div className="center-text py-16">
            <span className="text-slate-400">Loading...</span>
          </div>
        ) : totalCount === 0 ? (
          <div className="center-text py-16 text-slate-400">
            No movies found matching your search criteria.
          </div>
        ) : (
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {movies.map((movie) => (
                <div key={movie._id} className="group border rounded-2xl overflow-hidden hover:border-brand-400 transition-colors">
                  <img
                    src={movie.posterUrl || 'https://image.tmdb.org/t/p/w342/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg'}
                    alt={movie.title}
                    className="w-full h-48 object-cover"
                    loading="lazy"
                  />
                  <div className="p-2">
                    <h3 className="font-bold text-xs line-clamp-1">{movie.title}</h3>
                    <p className="text-[9px] mt-1">
                      ⭐ {movie.ratingAverage?.toFixed(1) || '8.0'}/10 ({movie.vote_count || 0} votes)
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

