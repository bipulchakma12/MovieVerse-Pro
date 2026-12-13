'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  ChevronRight,
  Clapperboard,
  Dices,
  Film,
  Loader2,
  Play,
  RefreshCw,
  SlidersHorizontal,
  Star,
  Tv,
  X,
} from 'lucide-react';

import { TMDB_API_KEY, TMDB_BASE_URL } from '@/utils/tmdbClient';
import {
  STREAMING_PLATFORMS,
  WATCH_COUNTRIES,
  findPlatform,
  getPlatformsForCountry,
  resolveWatchCountry,
  type StreamingPlatform,
  type WatchCountryCode,
} from '@/utils/watchProviders';

interface PickerResult {
  id: string;
  title: string;
  href: string;
  posterUrl: string;
  year: string;
  rating: string;
  overview: string;
  type: 'movie' | 'tv';
}

interface MoodPreset {
  key: string;
  label: string;
  emoji: string;
  description: string;
  movieGenres: number[];
  tvGenres: number[];
  minRating: number;
}

const MOODS: MoodPreset[] = [
  {
    key: 'any',
    label: 'Surprise me',
    emoji: '🎲',
    description: 'A bit of everything, sorted by what people are watching right now.',
    movieGenres: [],
    tvGenres: [],
    minRating: 0,
  },
  {
    key: 'feel-good',
    label: 'Feel-good',
    emoji: '😊',
    description: 'Comedy, family and easy-watch picks to lift the mood.',
    movieGenres: [35, 10751],
    tvGenres: [35],
    minRating: 6,
  },
  {
    key: 'mind-bending',
    label: 'Mind-bending',
    emoji: '🌀',
    description: 'Sci-fi, mystery and twist-driven stories that make you think.',
    movieGenres: [878, 9648],
    tvGenres: [10765, 9648],
    minRating: 6.5,
  },
  {
    key: 'action',
    label: 'Action-packed',
    emoji: '💥',
    description: 'Explosions, chases and high-stakes blockbusters.',
    movieGenres: [28, 12],
    tvGenres: [10759],
    minRating: 0,
  },
  {
    key: 'scary',
    label: 'Scary night',
    emoji: '👻',
    description: 'Horror and thriller picks for a tense evening.',
    movieGenres: [27, 53],
    tvGenres: [9648],
    minRating: 0,
  },
  {
    key: 'romantic',
    label: 'Romantic',
    emoji: '💘',
    description: 'Romance and heartfelt drama for date night.',
    movieGenres: [10749, 18],
    tvGenres: [18],
    minRating: 0,
  },
  {
    key: 'kids',
    label: 'For the kids',
    emoji: '🧸',
    description: 'Animation and family films that work for all ages.',
    movieGenres: [16, 10751],
    tvGenres: [16, 10762],
    minRating: 0,
  },
];

const GENRES: Array<{ id: number; label: string }> = [
  { id: 28, label: 'Action' },
  { id: 12, label: 'Adventure' },
  { id: 16, label: 'Animation' },
  { id: 35, label: 'Comedy' },
  { id: 80, label: 'Crime' },
  { id: 18, label: 'Drama' },
  { id: 10751, label: 'Family' },
  { id: 14, label: 'Fantasy' },
  { id: 27, label: 'Horror' },
  { id: 9648, label: 'Mystery' },
  { id: 10749, label: 'Romance' },
  { id: 878, label: 'Sci-Fi' },
  { id: 53, label: 'Thriller' },
];

const FALLBACK_POSTER =
  'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=342&q=80';

function slugify(title: string, id: string): string {
  const base = (title || 'title')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
  return `${base || 'title'}-${id}`;
}

function Chip({
  active,
  children,
  onClick,
  title,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-pressed={active}
      className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all ${
        active
          ? 'border-brand-500 bg-brand-600 text-white shadow-lg shadow-brand-600/25'
          : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-brand-500/40 hover:text-white'
      }`}
    >
      {children}
    </button>
  );
}

function MoviePickerContent() {
  const searchParams = useSearchParams();

  const initialRegion = useMemo(() => {
    const raw = searchParams.get('region') || 'US';
    return resolveWatchCountry(raw)?.code || 'US';
  }, [searchParams]);

  const initialPlatform = useMemo(() => {
    const raw = searchParams.get('platform') || '';
    const country = resolveWatchCountry(initialRegion);
    if (!raw || !country) return '';
    const platform = findPlatform(raw);
    return platform && typeof platform.providerIds[country.code] === 'number' ? platform.key : '';
  }, [searchParams, initialRegion]);

  const [mediaType, setMediaType] = useState<'movie' | 'tv'>('movie');
  const [countryCode, setCountryCode] = useState<WatchCountryCode>(initialRegion);
  const [platformKey, setPlatformKey] = useState<string>(initialPlatform);
  const [moodKey, setMoodKey] = useState<string>('any');
  const [genreId, setGenreId] = useState<number | null>(null);
  const [results, setResults] = useState<PickerResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  const country = useMemo(
    () => WATCH_COUNTRIES.find((item) => item.code === countryCode) || WATCH_COUNTRIES[0],
    [countryCode]
  );

  const availablePlatforms: StreamingPlatform[] = useMemo(
    () => getPlatformsForCountry(countryCode),
    [countryCode]
  );

  const mood = useMemo(() => MOODS.find((item) => item.key === moodKey) || MOODS[0], [moodKey]);

  // Drop a platform selection that is not offered in the newly chosen country.
  useEffect(() => {
    if (!platformKey) return;
    const platform = findPlatform(platformKey);
    if (!platform || typeof platform.providerIds[countryCode] !== 'number') {
      setPlatformKey('');
    }
  }, [countryCode, platformKey]);

  const fetchResults = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        api_key: TMDB_API_KEY,
        watch_region: countryCode,
        sort_by: 'popularity.desc',
        include_adult: 'false',
        page: '1',
        'vote_count.gte': mediaType === 'movie' ? '120' : '60',
      });

      const genrePool = genreId ? [genreId] : mediaType === 'movie' ? mood.movieGenres : mood.tvGenres;
      if (genrePool.length > 0) {
        params.set('with_genres', genrePool.join(mediaType === 'movie' ? ',' : '|'));
      }
      if (mood.minRating > 0) {
        params.set('vote_average.gte', String(mood.minRating));
      }

      if (platformKey) {
        const platform = findPlatform(platformKey);
        const providerId = platform?.providerIds[countryCode];
        if (providerId) params.set('with_watch_providers', String(providerId));
      }

      const res = await fetch(`${TMDB_BASE_URL}/discover/${mediaType}?${params.toString()}`, {
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) throw new Error(`TMDB responded ${res.status}`);

      const data = await res.json();
      const raw: any[] = Array.isArray(data?.results) ? data.results : [];

      const mapped: PickerResult[] = raw
        .filter((item) => item?.id && (item.title || item.name))
        .map((item) => {
          const title = mediaType === 'tv' ? item.name || item.original_name || '' : item.title || item.original_title || '';
          const date = mediaType === 'tv' ? item.first_air_date || '' : item.release_date || '';
          return {
            id: String(item.id),
            title,
            href: `/${mediaType}/${slugify(title, String(item.id))}`,
            posterUrl: item.poster_path ? `https://image.tmdb.org/t/p/w342${item.poster_path}` : FALLBACK_POSTER,
            year: date ? date.slice(0, 4) : '',
            rating:
              typeof item.vote_average === 'number' && item.vote_average > 0
                ? item.vote_average.toFixed(1)
                : '',
            overview: item.overview || '',
            type: mediaType,
          };
        })
        .filter((item) => item.title)
        .slice(0, 18);

      setResults(mapped);
      if (mapped.length === 0) {
        setError('No titles matched those filters. Try removing a filter or switching country.');
      }
    } catch {
      setError('Could not load recommendations right now. Please try again in a moment.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [countryCode, mediaType, genreId, mood, platformKey]);

  useEffect(() => {
    fetchResults();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countryCode, mediaType, genreId, moodKey, platformKey, nonce]);

  const activeFilterCount =
    (platformKey ? 1 : 0) + (moodKey !== 'any' ? 1 : 0) + (genreId ? 1 : 0) + (mediaType !== 'movie' ? 1 : 0);

  const resetFilters = () => {
    setMediaType('movie');
    setPlatformKey('');
    setMoodKey('any');
    setGenreId(null);
    setNonce((value) => value + 1);
  };

  return (
    <div className="space-y-8">
      {/* Filter panel */}
      <section className="space-y-6 rounded-3xl border border-white/10 bg-[#14151c] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-white">
            <SlidersHorizontal className="h-4 w-4 text-brand-400" /> Build your pick
          </h2>
          <div className="flex items-center gap-2">
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-full border border-white/10 px-3 py-1.5 text-[11px] font-bold text-slate-300 hover:border-rose-500/40 hover:text-white"
              >
                <X className="h-3 w-3" /> Reset ({activeFilterCount})
              </button>
            )}
            <button
              type="button"
              onClick={() => setNonce((value) => value + 1)}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-brand-700"
            >
              <Dices className="h-3.5 w-3.5" /> Surprise me
            </button>
          </div>
        </div>

        {/* Media type */}
        <div className="space-y-2">
          <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">I want a</p>
          <div className="flex flex-wrap gap-2">
            <Chip active={mediaType === 'movie'} onClick={() => setMediaType('movie')}>
              <span className="inline-flex items-center gap-1.5">
                <Film className="h-3.5 w-3.5" /> Movie
              </span>
            </Chip>
            <Chip active={mediaType === 'tv'} onClick={() => setMediaType('tv')}>
              <span className="inline-flex items-center gap-1.5">
                <Tv className="h-3.5 w-3.5" /> TV series
              </span>
            </Chip>
          </div>
        </div>

        {/* Mood */}
        <div className="space-y-2">
          <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">Mood</p>
          <div className="flex flex-wrap gap-2">
            {MOODS.map((item) => (
              <Chip
                key={item.key}
                active={moodKey === item.key}
                onClick={() => setMoodKey(item.key)}
                title={item.description}
              >
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden>{item.emoji}</span> {item.label}
                </span>
              </Chip>
            ))}
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500">{mood.description}</p>
        </div>

        {/* Country */}
        <div className="space-y-2">
          <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">
            Where are you watching from?
          </p>
          <div className="flex flex-wrap gap-2">
            {WATCH_COUNTRIES.map((item) => (
              <Chip
                key={item.code}
                active={countryCode === item.code}
                onClick={() => setCountryCode(item.code)}
              >
                {item.name}
                {item.code === 'BD' && <span className="ml-1.5 text-[10px] opacity-70">বাংলা</span>}
              </Chip>
            ))}
          </div>
        </div>

        {/* Platform */}
        <div className="space-y-2">
          <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">
            Streaming platform (optional)
          </p>
          <div className="flex flex-wrap gap-2">
            <Chip active={platformKey === ''} onClick={() => setPlatformKey('')}>
              Any platform
            </Chip>
            {availablePlatforms.map((platform) => (
              <Chip
                key={platform.key}
                active={platformKey === platform.key}
                onClick={() => setPlatformKey(platform.key)}
              >
                {platform.name}
              </Chip>
            ))}
          </div>
          {countryCode === 'BD' && (
            <p className="text-[11px] leading-relaxed text-slate-500">
              বাংলাদেশে TMDB-এর প্ল্যাটফর্ম কভারেজ সীমিত। ফিল্টার খালি থাকলে ফলাফল শূন্য হতে পারে — &ldquo;Any platform&rdquo;
              বেছে নিন।
            </p>
          )}
        </div>

        {/* Genre */}
        <div className="space-y-2">
          <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">Genre</p>
          <div className="flex flex-wrap gap-2">
            <Chip active={genreId === null} onClick={() => setGenreId(null)}>
              All genres
            </Chip>
            {GENRES.map((genre) => (
              <Chip key={genre.id} active={genreId === genre.id} onClick={() => setGenreId(genre.id)}>
                {genre.label}
              </Chip>
            ))}
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <h2 className="text-lg font-black text-white sm:text-2xl">Your picks</h2>
            <p className="mt-1 text-xs text-slate-400">
              {mediaType === 'movie' ? 'Movies' : 'TV series'}
              {genreId ? ` · ${GENRES.find((g) => g.id === genreId)?.label}` : ''}
              {moodKey !== 'any' ? ` · ${mood.label}` : ''}
              {platformKey ? ` · ${findPlatform(platformKey)?.name}` : ''} · {country.name}
            </p>
          </div>
          <button
            type="button"
            onClick={fetchResults}
            disabled={loading}
            className="inline-flex items-center gap-1.5 text-[11px] font-bold text-brand-300 hover:text-white disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh picks
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 sm:gap-5">
            {Array.from({ length: 12 }).map((_, index) => (
              <div key={index} className="animate-pulse space-y-2">
                <div className="aspect-[2/3] rounded-xl bg-white/5" />
                <div className="h-3 w-4/5 rounded bg-white/5" />
                <div className="h-2.5 w-2/5 rounded bg-white/5" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="space-y-2 rounded-2xl border border-dashed border-white/15 bg-[#14151c]/70 p-6 text-center">
            <p className="text-sm font-bold text-white">No matches yet</p>
            <p className="text-xs text-slate-400">{error}</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 sm:gap-5">
            {results.map((item) => (
              <Link
                key={`${item.type}-${item.id}`}
                href={item.href}
                className="group flex flex-col space-y-2 rounded-2xl border border-white/10 bg-[#14151c] p-1.5 transition-all hover:border-brand-500/40"
              >
                <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-slate-900">
                  <img
                    src={item.posterUrl}
                    alt={`${item.title} poster`}
                    width={342}
                    height={513}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-white">
                      <Play className="h-4 w-4 fill-current" />
                    </span>
                  </div>
                  {item.rating && (
                    <span className="absolute right-1.5 top-1.5 flex items-center gap-0.5 rounded-md bg-black/80 px-1.5 py-0.5 text-[9px] font-bold text-amber-400">
                      <Star className="h-2.5 w-2.5 fill-amber-400" /> {item.rating}
                    </span>
                  )}
                </div>
                <div className="px-1 pb-1">
                  <h3 className="line-clamp-1 text-xs font-bold text-white group-hover:text-brand-300">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    {item.year || '2026'} · {item.type === 'tv' ? 'Series' : 'Movie'}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#14151c] p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-white">
          <Clapperboard className="h-4 w-4 text-brand-400" /> Prefer to browse manually?
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            { label: 'Trending movies', href: '/trending' },
            { label: 'Top IMDb', href: '/top-imdb' },
            { label: 'TV shows', href: '/tv' },
            { label: 'Upcoming 2027', href: '/upcoming-2027' },
            { label: 'Where to watch', href: '/where-to-watch' },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-semibold text-slate-300 transition-all hover:border-brand-500/40 hover:text-white"
            >
              {link.label} <ChevronRight className="h-3 w-3" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function MoviePickerClient() {
  return (
    <React.Suspense
      fallback={
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#14151c] p-10 text-sm text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading movie picker…
        </div>
      }
    >
      <MoviePickerContent />
    </React.Suspense>
  );
}
