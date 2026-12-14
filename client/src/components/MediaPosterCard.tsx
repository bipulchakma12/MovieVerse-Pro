'use client';

import React from 'react';
import Link from 'next/link';
import { Film, Play, Star, Tv } from 'lucide-react';
import { TiltCard } from '@/components/TiltCard';

export interface MediaPosterCardProps {
  /** Destination URL, e.g. /movie/slug or /tv/123 */
  href: string;
  title: string;
  posterUrl?: string | null;
  rating?: number | null;
  year?: string | number | null;
  /** Small secondary info shown after the year, e.g. "126min" or "2.5M votes" */
  meta?: string | null;
  type?: 'movie' | 'tv';
  /** Optional rank badge for ordered lists such as Top IMDb */
  rank?: number;
  /** Accessible label / native tooltip for the link */
  ariaLabel?: string;
  linkTitle?: string;
  /** Load the poster eagerly (first row above the fold) */
  eager?: boolean;
}

/**
 * Shared poster card used on the home feed and every catalog page
 * (Movies, TV Shows, Top IMDb).
 *
 * Matches the home page hover treatment:
 *  - 3D tilt + moving glare (TiltCard)
 *  - light sweep (shine)
 *  - brand border glow
 *  - poster zoom (scale-110)
 *  - dark gradient + gradient play button scaling in
 *  - title colour shift to brand-400
 */
export function MediaPosterCard({
  href,
  title,
  posterUrl,
  rating,
  year,
  meta,
  type = 'movie',
  rank,
  ariaLabel,
  linkTitle,
  eager = false,
}: MediaPosterCardProps) {
  const isTv = type === 'tv';
  const resolvedPoster = posterUrl
    ? posterUrl.replace('/original/', '/w342/')
    : null;
  const roundedRating =
    rating != null && rating > 0
      ? Math.round(rating * 10) / 10
      : null;

  return (
    <Link
      href={href}
      title={linkTitle}
      aria-label={ariaLabel || `Stream ${title}`}
      className="group shine relative z-10 flex h-full cursor-pointer touch-manipulation flex-col overflow-hidden rounded-2xl glass-panel shadow-card-3d hover:border-brand-400/40 transition-colors"
    >
      <TiltCard className="h-full" intensity={10}>
        <div className="pointer-events-none relative aspect-[2/3] overflow-hidden bg-slate-900">
          {resolvedPoster ? (
            <img
              src={resolvedPoster}
              alt={`${title} poster`}
              width={342}
              height={513}
              draggable={false}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
              loading={eager ? 'eager' : 'lazy'}
              decoding="async"
            />
          ) : (
            <div
              className="flex h-full w-full items-center justify-center text-4xl text-slate-500"
              aria-hidden="true"
            >
              {isTv ? '📺' : '🎬'}
            </div>
          )}

          {/* Gradient overlay — deepens on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/5 to-transparent opacity-70 group-hover:opacity-95 transition-opacity duration-300" />

          {/* Type Badge */}
          <div
            className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold text-white uppercase tracking-wider backdrop-blur-md flex items-center gap-1 shadow-md border border-white/15 ${
              isTv ? 'bg-sky-500/80' : 'bg-fuchsia-600/80'
            }`}
          >
            {isTv ? (
              <Tv className="w-2.5 h-2.5" />
            ) : (
              <Film className="w-2.5 h-2.5" />
            )}
            {isTv ? 'TV' : 'Movie'}
          </div>

          {/* Rating Badge */}
          {roundedRating != null && (
            <div className="absolute top-2 right-2 px-1.5 sm:px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-[9px] sm:text-[10px] font-bold text-amber-400 flex items-center gap-0.5 sm:gap-1 shadow border border-white/10">
              <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-amber-400" />
              {roundedRating.toFixed(1)}
            </div>
          )}

          {/* Optional rank badge (Top IMDb) */}
          {rank != null && (
            <div className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded-md bg-black/75 backdrop-blur-md text-[10px] font-black text-white border border-white/10">
              #{rank}
            </div>
          )}

          {/* Hover Play Icon Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-brand-900/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-brand-500 to-cyan-400 text-white flex items-center justify-center shadow-glow transform scale-75 group-hover:scale-100 transition-transform duration-300">
              <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current ml-0.5" />
            </div>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-2.5 sm:p-3">
          <h3 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white line-clamp-1 group-hover:text-brand-400 transition-colors">
            {title}
          </h3>
          {(year || meta) && (
            <div className="mt-1 flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400">
              {year && <span>{year}</span>}
              {year && meta && (
                <span className="h-0.5 w-0.5 rounded-full bg-slate-500" />
              )}
              {meta && <span className="truncate">{meta}</span>}
            </div>
          )}
        </div>
      </TiltCard>
    </Link>
  );
}

export default MediaPosterCard;
