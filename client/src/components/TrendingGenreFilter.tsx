'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

interface GenreFilterProps {
  initialGenre?: number;
  onGenreChange?: (genreId: number) => void;
}

/**
 * GenreFilter - Small use client component that handles
 * pill styling and hover effects for genre filtering.
 * Data fetching stays server-rendered; this component only
 * manages the active state visual presentation.
 */
export function GenreFilter({ initialGenre }: GenreFilterProps) {
  const [activeGenre, setActiveGenre] = useState<number | undefined>(
    initialGenre
  );

  const genreNames = [
    'Action',
    'Drama',
    'Comedy',
    'Thriller',
    'Horror',
    'Sci-Fi',
  ];

  const genreIds: Record<string, number> = {
    action: 28,
    drama: 18,
    comedy: 35,
    thriller: 53,
    horror: 27,
    'sci-fi': 878,
  };

  return (
    <div className="flex flex-col sm:flex-row items-center gap-2 overflow-x-auto pb-3 scrollbar-none">
      <Link
        key="all"
        href="/trending"
        className={`relative overflow-hidden group px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-300 transform hover:scale-105 active:scale-95 ${activeGenre === null || activeGenre === undefined
          ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-lg shadow-rose-600/30 font-black scale-105'
          : 'bg-white/5 text-slate-300 border border-white/10 hover:border-rose-500/50 hover:shadow-md hover:shadow-rose-500/10'}`}
      >
        <span className="relative z-10 flex items-center gap-1.5 transition-colors duration-300 {activeGenre === null || activeGenre === undefined ? 'group-hover:text-white font-semibold' : ''}">
          All Genres
        </span>
      </Link>

      {genreNames.map((name) => {
        const id = genreIds[name.toLowerCase() as keyof typeof genreIds];
        if (!id) return null;
        const isActive = activeGenre === id;
        return (
          <Link
            key={id}
            href={`/trending?genre=${id}`}
            className={`relative overflow-hidden group px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-300 transform hover:scale-105 active:scale-95 ${isActive
              ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-lg shadow-rose-600/30 font-black scale-105'
              : 'bg-white/5 text-slate-300 border border-white/10 hover:border-rose-500/50 hover:shadow-md hover:shadow-rose-500/10'}`}
          >
            <span className="relative z-10 flex items-center gap-1.5 transition-colors duration-300 {isActive ? 'group-hover:text-white font-semibold' : ''}">
              {name}
            </span>
          </Link>
        );
      })}
    </div>
  );
}