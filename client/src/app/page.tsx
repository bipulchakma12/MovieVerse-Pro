'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Flame,
  Star,
  Sparkles,
  MonitorPlay,
  Tv,
  Film,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Info,
  ArrowRight,
  BadgeCheck,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import EzoicAdSlot from '@/components/EzoicAdSlot';
import JsonLd from '@/components/JsonLd';
import { TiltCard } from '@/components/TiltCard';
import { Reveal } from '@/components/Reveal';
import { HOME_FAQS, SEARCH_TERM_GROUPS } from '@/data/collections';

/**
 * Royalty-free cinematic clips used as the hero's ambient background.
 * Self-hosted in /public/videos so the motion never depends on a third-party
 * embed (YouTube embeds are blocked on many hosts/networks).
 */
const HERO_VIDEO_SOURCES = ['/videos/hero-projector.mp4', '/videos/hero-film-reel.mp4'];

const homeFaqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: HOME_FAQS.map((faq) => ({
    '@type': 'Question',
    name: faq.q,
    acceptedAnswer: { '@type': 'Answer', text: faq.a },
  })),
};

interface MediaItem {
  _id: string;
  tmdbId?: string;
  title: string;
  slug: string;
  posterUrl: string;
  bannerUrl?: string;
  releaseYear?: number;
  runtimeMinutes?: number;
  ratingAverage?: number;
  type: 'movie' | 'tv';
  runtimeOrSeasons?: string;
  genres?: any[];
  storyline?: string;
}

// Instant Pre-rendered Blockbuster Heroes (0ms instant display on refresh with optimized high-speed image sizes)
const INITIAL_HERO_BLOCKBUSTERS: MediaItem[] = [
  {
    _id: '634649',
    tmdbId: '634649',
    title: 'Spider-Man: No Way Home',
    slug: 'spider-man-no-way-home-634649',
    posterUrl: 'https://image.tmdb.org/t/p/w500/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg',
    bannerUrl: 'https://image.tmdb.org/t/p/w1280/14QbnygCuTO0vl7CAFmPf1fgZfV.jpg',
    releaseYear: 2021,
    runtimeMinutes: 148,
    runtimeOrSeasons: '148min',
    ratingAverage: 8.2,
    type: 'movie',
    storyline: 'Peter Parker seeks the help of Doctor Strange to make people forget his identity as Spider-Man, leading to dangerous multiverse collisions.',
  },
  {
    _id: '533535',
    tmdbId: '533535',
    title: 'Deadpool & Wolverine',
    slug: 'deadpool-and-wolverine-533535',
    posterUrl: 'https://image.tmdb.org/t/p/w500/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg',
    bannerUrl: 'https://image.tmdb.org/t/p/w1280/yDHYTjA3R0jFYba16jBB1jv82E9.jpg',
    releaseYear: 2024,
    runtimeMinutes: 128,
    runtimeOrSeasons: '128min',
    ratingAverage: 8.0,
    type: 'movie',
    storyline: 'A listless Wade Wilson toils in civilian life until a threat to his universe forces him to team up with an even more reluctant Wolverine.',
  },
  {
    _id: '693134',
    tmdbId: '693134',
    title: 'Dune: Part Two',
    slug: 'dune-part-two-693134',
    posterUrl: 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
    bannerUrl: 'https://image.tmdb.org/t/p/w1280/xOMo8BRK7PfcJv9JCnx7s520b4q.jpg',
    releaseYear: 2024,
    runtimeMinutes: 166,
    runtimeOrSeasons: '166min',
    ratingAverage: 8.6,
    type: 'movie',
    storyline: 'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.',
  },
  {
    _id: '872585',
    tmdbId: '872585',
    title: 'Oppenheimer',
    slug: 'oppenheimer-872585',
    posterUrl: 'https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg',
    bannerUrl: 'https://image.tmdb.org/t/p/w1280/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg',
    releaseYear: 2023,
    runtimeMinutes: 180,
    runtimeOrSeasons: '180min',
    ratingAverage: 8.9,
    type: 'movie',
    storyline: 'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb during World War II.',
  },
  {
    _id: '1399',
    tmdbId: '1399',
    title: 'Game of Thrones',
    slug: 'game-of-thrones-1399',
    posterUrl: 'https://image.tmdb.org/t/p/w500/7WUHnWGx5OO145IRxPDUkQSh4C7.jpg',
    bannerUrl: 'https://image.tmdb.org/t/p/w1280/suopoADq0k8YZr4dQXcU6p0k3xH.jpg',
    releaseYear: 2011,
    runtimeOrSeasons: '8 Seasons',
    ratingAverage: 8.4,
    type: 'tv',
    storyline: 'Nine noble families fight for control over the lands of Westeros, while an ancient enemy returns after being dormant for millennia.',
  },
  {
    _id: '76600',
    tmdbId: '76600',
    title: 'Avatar: The Way of Water',
    slug: 'avatar-the-way-of-water-76600',
    posterUrl: 'https://image.tmdb.org/t/p/w500/t6HIqrRAclMCA60NsSmeqe9RmNV.jpg',
    bannerUrl: 'https://image.tmdb.org/t/p/w1280/ovM06PdF36CfeK0upcN0G986VWn.jpg',
    releaseYear: 2022,
    runtimeMinutes: 192,
    runtimeOrSeasons: '192min',
    ratingAverage: 7.8,
    type: 'movie',
    storyline: 'Jake Sully lives with his newfound family on the extrasolar moon Pandora. Once a familiar threat returns, Jake must work with the army of the Na\'vi.',
  }
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<'all' | 'movie' | 'tv'>('all');
  const [allMedia, setAllMedia] = useState<MediaItem[]>(INITIAL_HERO_BLOCKBUSTERS);
  const [heroSlides, setHeroSlides] = useState<MediaItem[]>(INITIAL_HERO_BLOCKBUSTERS);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [videoEnabled, setVideoEnabled] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoSourceIndex, setVideoSourceIndex] = useState(0);
  const [videoExhausted, setVideoExhausted] = useState(false);
  const slideTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Mobile Touch Swipe Gesture Detection
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const diff = touchStartX.current - touchEndX.current;
    if (diff > 45) {
      nextSlide(); // Swipe Left -> Next Slide
    } else if (diff < -45) {
      prevSlide(); // Swipe Right -> Prev Slide
    }
    touchStartX.current = 0;
    touchEndX.current = 0;
  };

  useEffect(() => {
    // Fast parallel background fetch
    const fetchHomeCatalog = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

        // Parallel TMDB & API fetch with 2s timeout
        const fetchMoviesPromise = fetch(`${apiUrl}/movies?limit=24`, { signal: AbortSignal.timeout(2000) })
          .then((res) => (res.ok ? res.json() : null))
          .catch(() => null);

        const fetchTvPromise = fetch(`${apiUrl}/tv?limit=24`, { signal: AbortSignal.timeout(2000) })
          .then((res) => (res.ok ? res.json() : null))
          .catch(() => null);

        const [movieData, tvData] = await Promise.all([fetchMoviesPromise, fetchTvPromise]);

        let moviesList: MediaItem[] = [];
        if (movieData && movieData.success && Array.isArray(movieData.data) && movieData.data.length > 0) {
          moviesList = movieData.data.map((m: any) => ({
            _id: m._id,
            tmdbId: m.tmdbId,
            title: m.title,
            slug: m.slug,
            posterUrl: m.posterUrl,
            bannerUrl: m.bannerUrl || m.posterUrl,
            releaseYear: m.releaseYear || 2024,
            ratingAverage: m.ratingAverage || 7.9,
            type: 'movie' as const,
            runtimeOrSeasons: `${m.runtimeMinutes || 135}min`,
            genres: m.genres,
            storyline: m.storyline,
          }));
        } else {
          const { fetchTMDBPopularMovies } = await import('@/utils/tmdbClient');
          const fallbackMovies = await fetchTMDBPopularMovies();
          if (fallbackMovies && fallbackMovies.length > 0) {
            moviesList = fallbackMovies.slice(0, 24).map((m: any) => ({
              _id: m._id,
              tmdbId: m.tmdbId,
              title: m.title,
              slug: m.slug,
              posterUrl: m.posterUrl,
              bannerUrl: m.bannerUrl || m.posterUrl,
              releaseYear: m.releaseYear || 2024,
              ratingAverage: m.ratingAverage || 7.9,
              type: 'movie' as const,
              runtimeOrSeasons: `${m.runtimeMinutes || 135}min`,
              genres: m.genres,
              storyline: m.storyline,
            }));
          }
        }

        let tvList: MediaItem[] = [];
        if (tvData && tvData.success && Array.isArray(tvData.data) && tvData.data.length > 0) {
          tvList = tvData.data.map((t: any) => ({
            _id: t._id,
            tmdbId: t.tmdbId,
            title: t.name,
            slug: t.slug,
            posterUrl: t.posterUrl,
            bannerUrl: t.bannerUrl || t.posterUrl,
            releaseYear: t.firstAirYear || 2024,
            ratingAverage: t.ratingAverage || 8.1,
            type: 'tv' as const,
            runtimeOrSeasons: `${t.numberOfSeasons || 1} Seasons`,
            genres: t.genres,
            storyline: t.storyline,
          }));
        } else {
          const { fetchTMDBPopularTvShows } = await import('@/utils/tmdbClient');
          const fallbackTv = await fetchTMDBPopularTvShows();
          if (fallbackTv && fallbackTv.length > 0) {
            tvList = fallbackTv.slice(0, 24).map((t: any) => ({
              _id: t._id,
              tmdbId: t.tmdbId,
              title: t.name,
              slug: t.slug,
              posterUrl: t.posterUrl,
              bannerUrl: t.bannerUrl || t.posterUrl,
              releaseYear: t.firstAirYear || 2024,
              ratingAverage: t.ratingAverage || 8.1,
              type: 'tv' as const,
              runtimeOrSeasons: `${t.numberOfSeasons || 1} Seasons`,
              genres: t.genres,
              storyline: t.storyline,
            }));
          }
        }

        if (moviesList.length > 0) {
          setHeroSlides(moviesList.slice(0, 6));
        }

        const combined: MediaItem[] = [];
        const maxLen = Math.max(moviesList.length, tvList.length);
        for (let i = 0; i < maxLen; i++) {
          if (i < moviesList.length) combined.push(moviesList[i]);
          if (i < tvList.length) combined.push(tvList[i]);
        }

        if (combined.length > 0) {
          setAllMedia(combined);
        }
      } catch (e) {
        console.error('Fast catalog sync:', e);
      }
    };

    fetchHomeCatalog();

    // Real-Time Live Auto-Update: Polling every 5 minutes for globally published movies
    const autoSyncTimer = setInterval(fetchHomeCatalog, 5 * 60 * 1000);
    return () => clearInterval(autoSyncTimer);
  }, []);

  // Automatic Hero Carousel Slider Interval (every 5 seconds)
  useEffect(() => {
    if (heroSlides.length <= 1 || isPaused) return;

    slideTimerRef.current = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, videoEnabled ? 9000 : 5000);

    return () => {
      if (slideTimerRef.current) clearInterval(slideTimerRef.current);
    };
  }, [heroSlides, isPaused, currentSlide, videoEnabled]);

  const nextSlide = () => {
    if (heroSlides.length === 0) return;
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const prevSlide = () => {
    if (heroSlides.length === 0) return;
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const currentHero = heroSlides[currentSlide] || heroSlides[0];

  // Respect reduced-motion and data-saver preferences before loading a video.
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const connection = (navigator as any).connection;
    setVideoEnabled(!reducedMotion && !connection?.saveData);
  }, []);

  // Show the movie backdrop until the background clip is actually playable.
  useEffect(() => {
    setVideoReady(false);
  }, [videoSourceIndex]);

  const handleVideoError = () => {
    setVideoReady(false);
    if (videoSourceIndex + 1 < HERO_VIDEO_SOURCES.length) {
      setVideoSourceIndex(videoSourceIndex + 1);
    } else {
      setVideoExhausted(true);
    }
  };

  const displayedMedia =
    activeTab === 'all'
      ? allMedia
      : activeTab === 'movie'
      ? allMedia.filter((item) => item.type === 'movie')
      : allMedia.filter((item) => item.type === 'tv');

  return (
    <div className="relative space-y-10 sm:space-y-16 pb-24 animate-fade-in">
      <JsonLd data={homeFaqJsonLd} />

      {/* Static, crawlable H1 for search engines describing the site. */}
      <h1 className="text-[20px] sm:text-[24px] font-black text-slate-900 dark:text-white mb-4 leading-tight">
        MovieVerse Pro — Watch New Movies, Free Movies, Movies 2024 &amp; 2025 and TV Shows Online in HD
      </h1>
      
      {/* Cinematic 3D Hero */}
      {currentHero && (
        <section
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="relative w-full min-h-[600px] sm:min-h-[660px] lg:min-h-[720px] overflow-hidden select-none group"
        >
          {/* Backdrop + aurora lighting */}
          <div className="absolute inset-0 z-0 overflow-hidden">
            {/* Movie backdrop: poster/LCP image and graceful fallback if video cannot play */}
            <img
              key={currentHero._id}
              src={currentHero.bannerUrl ? currentHero.bannerUrl.replace('/original/', '/w1280/') : (currentHero.posterUrl || '').replace('/original/', '/w780/')}
              alt={`${currentHero.title} backdrop`}
              width={1280}
              height={720}
              className="animate-kenburns h-full w-full object-cover object-center opacity-100"
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />

            {/* Ambient cinema footage — muted, looping and non-interactive */}
            {videoEnabled && !videoExhausted && (
              <div
                className={`absolute inset-0 overflow-hidden transition-opacity duration-[1400ms] ease-out ${
                  videoReady ? 'opacity-80 mix-blend-screen' : 'opacity-0'
                }`}
              >
                <video
                  key={HERO_VIDEO_SOURCES[videoSourceIndex]}
                  src={HERO_VIDEO_SOURCES[videoSourceIndex]}
                  poster={currentHero.bannerUrl ? currentHero.bannerUrl.replace('/original/', '/w1280/') : undefined}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  disablePictureInPicture
                  controls={false}
                  aria-hidden="true"
                  tabIndex={-1}
                  onCanPlay={(event) => {
                    setVideoReady(true);
                    // If the browser blocks muted autoplay, keep the Ken Burns
                    // backdrop instead of showing a frozen video frame.
                    event.currentTarget.play().catch(() => setVideoExhausted(true));
                  }}
                  onError={handleVideoError}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                />
              </div>
            )}

            {/* Cinematic colour grade + readability gradients */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#05050c] via-[#05050c]/70 to-[#05050c]/15" />
            <div className="absolute inset-0 bg-gradient-to-br from-[#3b0764]/35 via-transparent to-[#083344]/30 mix-blend-color" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_32%,rgba(139,92,246,0.34),transparent_45%),radial-gradient(circle_at_88%_72%,rgba(34,211,238,0.2),transparent_42%)]" />
            <div className="pointer-events-none absolute -inset-x-1/3 top-0 h-full animate-light-sweep bg-[linear-gradient(115deg,transparent_38%,rgba(196,181,253,0.16)_50%,transparent_62%)]" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#06060e]/45 via-transparent to-[#06060e]" />
            <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#06060e] via-[#06060e]/70 to-transparent" />
            <div className="absolute inset-0 bg-grid opacity-20" />
            <div className="film-grain absolute inset-0" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 pb-16 sm:pb-20">
            <div className="grid min-w-0 lg:grid-cols-[1.1fr_0.9fr] items-center gap-10 min-h-[500px]">

              {/* Copy + actions */}
              <div className="min-w-0 max-w-2xl space-y-4 sm:space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0e0e1c]/80 backdrop-blur-xl px-3.5 py-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-[0.18em] text-white shadow-glow">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
                  </span>
                  Now streaming in 4K
                  <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                </div>

                <h2 className="text-3xl sm:text-5xl lg:text-6xl xl:text-7xl font-black leading-[0.98] tracking-tight text-gradient-hero break-words line-clamp-3">
                  {currentHero.title}
                </h2>

                <div className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/25 bg-cyan-400/10 px-2.5 py-1 text-cyan-200">
                    <BadgeCheck className="h-3.5 w-3.5" /> HD 4K
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-slate-200">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {currentHero.ratingAverage || 7.9} IMDb
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-slate-200">
                    {currentHero.releaseYear || 2024}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-slate-200">
                    {currentHero.runtimeOrSeasons || '145min'}
                  </span>
                </div>

                {currentHero.storyline && (
                  <p className="hidden sm:block max-w-xl text-sm leading-relaxed text-slate-300/90 line-clamp-3">
                    {currentHero.storyline}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href={currentHero.type === 'tv' ? `/tv/${currentHero.slug || currentHero._id}` : `/movie/${currentHero.slug || currentHero._id}`}
                    className="btn-3d shine px-6 sm:px-8 py-3 sm:py-3.5 rounded-full bg-gradient-to-r from-brand-600 via-violet-500 to-cyan-500 text-white font-extrabold text-xs sm:text-sm flex items-center gap-2 shadow-glow hover:brightness-110"
                  >
                    <Play className="w-4 h-4 fill-current" /> Watch now
                  </Link>
                  <Link
                    href={currentHero.type === 'tv' ? `/tv/${currentHero.slug || currentHero._id}` : `/movie/${currentHero.slug || currentHero._id}`}
                    className="px-5 sm:px-6 py-3 sm:py-3.5 rounded-full border border-white/15 bg-white/10 backdrop-blur-md text-white font-bold text-xs sm:text-sm hover:bg-white/20 transition-all hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-1.5"
                  >
                    <Info className="w-4 h-4" /> Details
                  </Link>
                  <Link
                    href={currentHero.type === 'tv' ? '/tv' : '/trending'}
                    className="hidden sm:inline-flex items-center gap-1.5 px-2 py-3 text-xs font-bold text-slate-300 hover:text-white transition-colors"
                  >
                    Explore more <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1.5"><Zap className="h-3.5 w-3.5 text-amber-400" /> Instant play</span>
                  <span className="h-1 w-1 rounded-full bg-slate-600" />
                  <span>No sign-up needed</span>
                  <span className="h-1 w-1 rounded-full bg-slate-600" />
                  <span>Ad-light experience</span>
                </div>
              </div>

              {/* Floating 3D poster */}
              <div className="hidden lg:flex items-center justify-center hero-poster-scene">
                <div className="relative w-[280px] xl:w-[320px]">
                  <div className="hero-orbit" />
                  <div className="hero-poster-3d">
                    <img
                      src={currentHero.posterUrl ? currentHero.posterUrl.replace('/original/', '/w500/') : ''}
                      alt={`${currentHero.title} poster`}
                      width={500}
                      height={750}
                      className="w-full aspect-[2/3] object-cover"
                      loading="eager"
                      decoding="async"
                    />
                    <div className="absolute inset-0 rounded-[1.4rem] bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <div className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-[10px] font-black uppercase tracking-[0.22em] text-cyan-200 backdrop-blur-md">
                      Featured today
                    </div>
                  </div>

                  <div className="absolute -right-10 top-6 border border-white/10 bg-[#0e0e1c]/85 backdrop-blur-xl rounded-2xl px-4 py-3 shadow-glow animate-float-soft">
                    <div className="flex items-center gap-2">
                      <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">IMDb</p>
                        <p className="text-sm font-black text-white">{currentHero.ratingAverage || 7.9}/10</p>
                      </div>
                    </div>
                  </div>

                  <div className="absolute -left-10 bottom-16 border border-white/10 bg-[#0e0e1c]/85 backdrop-blur-xl rounded-2xl px-4 py-3 shadow-glow-cyan animate-float-soft [animation-delay:1.2s]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Quality</p>
                    <p className="text-sm font-black text-gradient">4K HDR</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Left & Right Arrow Navigation Controls */}
          <button
            onClick={prevSlide}
            aria-label="Previous Slide"
            className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full border border-white/10 bg-[#0e0e1c]/85 backdrop-blur-xl text-white opacity-0 group-hover:opacity-100 transition-all z-20 active:scale-90 hidden sm:block hover:shadow-glow"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={nextSlide}
            aria-label="Next Slide"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full border border-white/10 bg-[#0e0e1c]/85 backdrop-blur-xl text-white opacity-0 group-hover:opacity-100 transition-all z-20 active:scale-90 hidden sm:block hover:shadow-glow"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Bottom Right Pagination Dots */}
          <div className="absolute bottom-5 right-4 sm:right-8 z-20 flex items-center gap-1.5 sm:gap-2 border border-white/10 bg-[#0e0e1c]/85 backdrop-blur-xl px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full">
            {heroSlides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`rounded-full transition-all duration-300 ${
                  idx === currentSlide
                    ? 'w-6 h-2 sm:h-2.5 bg-gradient-to-r from-brand-400 to-cyan-400 shadow-glow'
                    : 'w-2 h-2 sm:w-2.5 sm:h-2.5 bg-white/40 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </section>
      )}

      {/* Ezoic — Step 3: ad placement (header row is Ezoic-managed) */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3 sm:pt-4">
        <EzoicAdSlot className="w-full h-24 sm:h-28 rounded-xl bg-slate-100/60 dark:bg-white/[0.03] border border-dashed border-slate-300 dark:border-white/10 flex items-center justify-center" />
      </div>

      {/* Main Combined Feed: Featured Movies & TV Shows */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-5 sm:space-y-7">
        
        {/* Section Header with Category Tabs */}
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500/20 to-cyan-400/10 border border-brand-400/25 text-brand-500 dark:text-brand-300 shadow-glow">
                <Flame className="w-5 h-5 sm:w-6 sm:h-6 fill-brand-400/30" />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.24em] text-brand-500 dark:text-brand-300/80">Hand-picked for you</p>
                <h2 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white">
                  Featured Movies &amp; TV Shows
                </h2>
              </div>
            </div>

            {/* Quick Filter Tabs */}
            <div className="flex items-center gap-1.5 glass-panel p-1.5 rounded-2xl overflow-x-auto scrollbar-none select-none">
              <button
                onClick={() => setActiveTab('all')}
                aria-label="Filter All Featured Titles"
                className={`group px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-300 flex items-center gap-1.5 ${
                  activeTab === 'all'
                    ? 'bg-gradient-to-r from-brand-600 to-cyan-500 text-white shadow-lg shadow-brand-600/40 scale-105'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-white/10 hover:scale-105 active:scale-95'
                }`}
              >
                <span className="group-hover:scale-125 transition-transform duration-300">🔥</span>
                <span>All Titles</span>
              </button>

              <button
                onClick={() => setActiveTab('movie')}
                aria-label="Filter Movies Only"
                className={`group px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-300 flex items-center gap-1.5 ${
                  activeTab === 'movie'
                    ? 'bg-gradient-to-r from-fuchsia-600 to-pink-500 text-white shadow-lg shadow-fuchsia-600/40 scale-105'
                    : 'text-slate-600 dark:text-slate-300 hover:text-fuchsia-600 dark:hover:text-fuchsia-300 hover:bg-slate-900/5 dark:hover:bg-white/10 hover:scale-105 active:scale-95'
                }`}
              >
                <span className="group-hover:scale-125 group-hover:rotate-12 transition-transform duration-300">🍿</span>
                <span>Movies</span>
              </button>

              <button
                onClick={() => setActiveTab('tv')}
                aria-label="Filter TV Series Only"
                className={`group px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-300 flex items-center gap-1.5 ${
                  activeTab === 'tv'
                    ? 'bg-gradient-to-r from-sky-600 to-cyan-500 text-white shadow-lg shadow-sky-600/40 scale-105'
                    : 'text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-300 hover:bg-slate-900/5 dark:hover:bg-white/10 hover:scale-105 active:scale-95'
                }`}
              >
                <span className="group-hover:scale-125 group-hover:-translate-y-0.5 transition-transform duration-300">📺</span>
                <span>TV Series</span>
              </button>
            </div>
          </div>
        </Reveal>

        {/* Media Grid: 2 Columns on Mobile, 6 Columns on Desktop */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-5">
          {displayedMedia.map((item, index) => {
            const targetUrl = item.type === 'movie' ? `/movie/${item.slug || item._id}` : `/tv/${item.slug || item._id}`;
            const isTv = item.type === 'tv';
            const optimizedPoster = item.posterUrl ? item.posterUrl.replace('/original/', '/w342/') : 'https://image.tmdb.org/t/p/w342/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg';

            return (
              <Reveal key={`${item.type}-${item._id}`} delay={(index % 6) * 55} className="h-full">
                <Link
                  href={targetUrl}
                  aria-label={`Stream ${item.title}`}
                  className="group shine relative z-10 flex h-full cursor-pointer touch-manipulation flex-col overflow-hidden rounded-2xl glass-panel shadow-card-3d hover:border-brand-400/40 transition-colors"
                >
                  <TiltCard className="h-full" intensity={10}>
                    <div className="pointer-events-none relative aspect-[2/3] overflow-hidden bg-slate-900">
                      <img
                        src={optimizedPoster}
                        alt={`${item.title} poster`}
                        width={342}
                        height={513}
                        draggable={false}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                        loading="lazy"
                        decoding="async"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/5 to-transparent opacity-70 group-hover:opacity-95 transition-opacity duration-300" />

                      {/* Type Badge */}
                      <div
                        className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold text-white uppercase tracking-wider backdrop-blur-md flex items-center gap-1 shadow-md border border-white/15 ${
                          isTv ? 'bg-sky-500/80' : 'bg-fuchsia-600/80'
                        }`}
                      >
                        {isTv ? <Tv className="w-2.5 h-2.5" /> : <Film className="w-2.5 h-2.5" />}
                        {isTv ? 'TV' : 'Movie'}
                      </div>

                      {/* Rating Badge */}
                      <div className="absolute top-2 right-2 px-1.5 sm:px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-[9px] sm:text-[10px] font-bold text-amber-400 flex items-center gap-0.5 sm:gap-1 shadow border border-white/10">
                        <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-amber-400" /> {item.ratingAverage || 8.0}
                      </div>

                      {/* Hover Play Icon Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-brand-900/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-brand-500 to-cyan-400 text-white flex items-center justify-center shadow-glow transform scale-75 group-hover:scale-100 transition-transform duration-300">
                          <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current ml-0.5" />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-2.5 sm:p-3">
                      <h3 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white line-clamp-1 group-hover:text-brand-400 transition-colors">
                        {item.title}
                      </h3>
                      <div className="mt-1 flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400">
                        <span>{item.releaseYear || 2024}</span>
                        <span className="h-0.5 w-0.5 rounded-full bg-slate-500" />
                        <span className="truncate">{item.runtimeOrSeasons}</span>
                      </div>
                    </div>
                  </TiltCard>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {[
            {
              icon: Star,
              title: 'Curated Ratings & Reviews',
              copy: 'Engage with film critics and enthusiasts. Share star ratings, replies, and helpful feedback.',
              tone: 'amber',
            },
            {
              icon: Flame,
              title: 'TMDB Live Sync',
              copy: 'Stream live popular blockbusters and TV series fetched directly from TMDB API with real posters.',
              tone: 'brand',
            },
            {
              icon: MonitorPlay,
              title: 'Multi-Server HD Streaming',
              copy: 'Stream movies & TV series with fast server switching, subtitles, resume memory, and fullscreen support.',
              tone: 'sky',
            },
          ].map((feature, index) => {
            const Icon = feature.icon;
            const tones: Record<string, { icon: string; glow: string; orb: string }> = {
              amber: {
                icon: 'text-amber-300 bg-amber-400/10 border-amber-300/25 group-hover:bg-amber-400 group-hover:text-black',
                glow: 'group-hover:border-amber-300/40',
                orb: 'from-amber-400/25',
              },
              brand: {
                icon: 'text-brand-300 bg-brand-400/10 border-brand-300/25 group-hover:bg-brand-500 group-hover:text-white',
                glow: 'group-hover:border-brand-300/40',
                orb: 'from-brand-500/30',
              },
              sky: {
                icon: 'text-cyan-300 bg-cyan-400/10 border-cyan-300/25 group-hover:bg-cyan-400 group-hover:text-black',
                glow: 'group-hover:border-cyan-300/40',
                orb: 'from-cyan-400/25',
              },
            };
            const tone = tones[feature.tone];

            return (
              <Reveal key={feature.title} delay={index * 90} className="h-full">
                <TiltCard className="h-full" intensity={7}>
                  <div className={`relative h-full overflow-hidden group p-6 sm:p-7 rounded-3xl glass-panel shadow-card-3d transition-all duration-500 cursor-pointer select-none ${tone.glow}`}>
                    <div className={`absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gradient-to-br ${tone.orb} to-transparent blur-2xl opacity-70 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none`} />
                    <div className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-brand-400/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                    <div className="relative z-10">
                      <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-4 group-hover:scale-110 group-hover:-rotate-6 transition-all duration-300 shadow-md ${tone.icon}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-1.5">
                        {feature.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {feature.copy}
                      </p>
                    </div>
                  </div>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* SEO Category Hub — links to year, genre, language and special pages */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <Reveal>
          <div className="rounded-3xl glass-panel shadow-card-3d p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-brand-400" />
              <h2 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white">
                Explore by Year, Genre &amp; Region
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Browse MovieVerse Pro by release year, genre, language or collection.
              Every link opens a dedicated page with titles, trailers, cast and free HD streaming.
            </p>

            {/* Year rows */}
            <div className="space-y-3 pt-1">
              <h3 className="text-xs font-black uppercase tracking-wider text-brand-500 dark:text-brand-300">
                Movies by year
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                {[
                  { label: 'Movies 2024', href: '/movies/2024' },
                  { label: 'Movies 2025', href: '/movies/2025' },
                  { label: 'Movies 2026', href: '/movies/2026' },
                  { label: 'Movies 2027', href: '/movies/2027' },
                  { label: 'Upcoming 2026', href: '/upcoming-movies' },
                  { label: 'Upcoming 2027', href: '/upcoming-movies' },
                  { label: 'New Movies', href: '/collections/new-movies' },
                  { label: 'Movies Out Now', href: '/collections/movies-out-now' },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="px-3 py-1.5 rounded-full text-[11px] font-semibold text-slate-700 dark:text-slate-300 bg-slate-900/[0.04] dark:bg-white/[0.04] border border-slate-900/10 dark:border-white/10 hover:text-brand-700 dark:hover:text-white hover:border-brand-500/40 hover:bg-brand-500/10 hover:-translate-y-0.5 transition-all"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Genre row */}
            <div className="space-y-3 pt-1">
              <h3 className="text-xs font-black uppercase tracking-wider text-brand-500 dark:text-brand-300">
                Movies by genre
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                {[
                  { label: 'Horror Movies', href: '/horror-movies' },
                  { label: 'Action Movies', href: '/action-movies' },
                  { label: 'Comedy Movies', href: '/comedy-movies' },
                  { label: 'Romance Movies', href: '/romance-movies' },
                  { label: 'Animated Movies', href: '/animated-movies' },
                  { label: 'Zombie Movies', href: '/zombie-movies' },
                  { label: 'Thriller Movies', href: '/thriller-movies' },
                  { label: 'Sci-Fi Movies', href: '/sci-fi-movies' },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="px-3 py-1.5 rounded-full text-[11px] font-semibold text-slate-700 dark:text-slate-300 bg-slate-900/[0.04] dark:bg-white/[0.04] border border-slate-900/10 dark:border-white/10 hover:text-brand-700 dark:hover:text-white hover:border-brand-500/40 hover:bg-brand-500/10 hover:-translate-y-0.5 transition-all"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Regional row */}
            <div className="space-y-3 pt-1">
              <h3 className="text-xs font-black uppercase tracking-wider text-brand-500 dark:text-brand-300">
                Movies by region &amp; language
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                {[
                  { label: 'Hollywood Movies', href: '/hollywood-movies' },
                  { label: 'Bollywood Movies', href: '/bollywood-movies' },
                  { label: 'Tollywood Movies', href: '/tollywood-movies' },
                  { label: 'Hindi Movies', href: '/hindi-movies' },
                  { label: 'Tamil Movies', href: '/tamil-movies' },
                  { label: 'Telugu Movies', href: '/telugu-movies' },
                  { label: 'Malayalam Movies', href: '/malayalam-movies' },
                  { label: 'Korean Movies', href: '/korean-movies' },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="px-3 py-1.5 rounded-full text-[11px] font-semibold text-slate-700 dark:text-slate-300 bg-slate-900/[0.04] dark:bg-white/[0.04] border border-slate-900/10 dark:border-white/10 hover:text-brand-700 dark:hover:text-white hover:border-brand-500/40 hover:bg-brand-500/10 hover:-translate-y-0.5 transition-all"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* TV & guides row */}
            <div className="space-y-3 pt-1">
              <h3 className="text-xs font-black uppercase tracking-wider text-brand-500 dark:text-brand-300">
                TV shows &amp; streaming guides
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                {[
                  { label: 'Popular TV Shows', href: '/collections/tv-shows' },
                  { label: 'Netflix TV Shows', href: '/collections/netflix-tv-shows' },
                  { label: 'Game of Thrones', href: '/collections/watch-game-of-thrones' },
                  { label: 'Squid Game Streaming', href: '/collections/squid-game-streaming' },
                  { label: 'Movie Reviews', href: '/movie-reviews' },
                  { label: 'Movie News', href: '/movie-news' },
                  { label: 'Legal Streaming Guide', href: '/legal-streaming-guide' },
                  { label: 'All Collections', href: '/collections' },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="px-3 py-1.5 rounded-full text-[11px] font-semibold text-slate-700 dark:text-slate-300 bg-slate-900/[0.04] dark:bg-white/[0.04] border border-slate-900/10 dark:border-white/10 hover:text-brand-700 dark:hover:text-white hover:border-brand-500/40 hover:bg-brand-500/10 hover:-translate-y-0.5 transition-all"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Popular searches + crawlable intro copy for search engines */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <Reveal>
          <div className="rounded-3xl glass-panel shadow-card-3d p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-brand-400" />
              <h2 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white">
                Watch Movies Online Free — New Releases, Genres &amp; TV Shows
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              MovieVerse Pro is a free movie and TV streaming catalog covering new movies, a movies 2024 full movie,
              movies in 2025, movies that are out now, classic old movies, and every major genre. Browse free movies,
              movies for watch, a website for free movies, horror and scary movies, comedies movies, romance in movies,
              actions movies, animated movies, funny movies and movies zombies, or dive into Tollywood movies,
              movies hindi new, movies tamil new, new telugu movies and movies full telugu. Every title opens a
              detail page with a trailer, cast, rating and an HD player.
            </p>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Looking for a specific title or series? Search for The Odyssey, Heart of the Beast,
              Spider-Man: Brand New Day, Avengers: Doomsday, Resident Evil, Home Alone, The Hunger Games:
              The Ballad of Songbirds &amp; Snakes, Mutiny or Obsession. For TV, jump straight to where to watch
              Game of Thrones free, squid game streaming, or squid game 2 streaming italiano — or browse
              to watch tv shows and great tv shows on netflix below.
            </p>

            <div className="space-y-4 pt-1">
              {SEARCH_TERM_GROUPS.map((group) => (
                <div key={group.label} className="space-y-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-brand-500 dark:text-brand-300">{group.label}</h3>
                  <div className="flex flex-wrap gap-2">
                    {group.terms.map((term) => (
                      <Link
                        key={`${group.label}-${term.phrase}`}
                        href={term.href}
                        className="px-3 py-1.5 rounded-full text-[11px] font-semibold text-slate-700 dark:text-slate-300 bg-slate-900/[0.04] dark:bg-white/[0.04] border border-slate-900/10 dark:border-white/10 hover:text-brand-700 dark:hover:text-white hover:border-brand-500/40 hover:bg-brand-500/10 hover:-translate-y-0.5 transition-all"
                      >
                        {term.phrase}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
              <Link
                href="/collections"
                className="inline-flex px-3 py-1.5 rounded-full text-[11px] font-bold text-brand-600 dark:text-brand-300 bg-brand-500/10 border border-brand-500/30 hover:text-white hover:bg-brand-600 transition-all"
              >
                All collections →
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* FAQ — targets the head terms people actually search for and feeds the
          FAQPage schema above so Bing/Google can show rich answers. */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <Reveal>
          <div className="rounded-3xl glass-panel shadow-card-3d p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2">
              <BadgeCheck className="h-5 w-5 text-cyan-400" />
              <h2 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white">
                Frequently asked questions about free movie streaming
              </h2>
            </div>
            <div className="divide-y divide-slate-900/10 dark:divide-white/5">
              {HOME_FAQS.map((faq) => (
                <details key={faq.q} className="group py-3">
                  <summary className="cursor-pointer list-none flex items-start justify-between gap-3 text-sm font-bold text-slate-900 dark:text-white">
                    <span>{faq.q}</span>
                    <ChevronRight className="w-4 h-4 text-brand-500 dark:text-brand-400 mt-0.5 flex-shrink-0 group-open:rotate-90 transition-transform" />
                  </summary>
                  <p className="pt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

    </div>
  );
}
