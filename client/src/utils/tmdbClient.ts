import {
  canonicalProviderName,
  WATCH_REGION_CODES,
  type WatchProvidersByRegion,
} from '@/utils/providerNames';

// Prefer the environment variable when it is configured, otherwise fall back to
// the project's public TMDB key so every list page keeps working in production.
export const TMDB_API_KEY =
  process.env.NEXT_PUBLIC_TMDB_API_KEY || '6e7c00461b0e03333f481d7c61800e3d';
export const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';
export const TMDB_IMAGE_ORIGINAL = 'https://image.tmdb.org/t/p/w1280';

const TMDB_TIMEOUT_MS = 10000;

/**
 * Normalise TMDB's `watch/providers` payload down to the four target markets.
 * Keeps only what the SEO templates and the Where to Watch section render.
 */
function normalizeWatchProviders(raw: any): WatchProvidersByRegion {
  const results = raw?.results;
  if (!results) return {};

  const out: WatchProvidersByRegion = {};
  const bucket = (region: any, key: 'flatrate' | 'free' | 'ads' | 'rent' | 'buy') =>
    Array.isArray(region?.[key])
      ? (region[key] as any[])
          .map((provider) => canonicalProviderName(provider?.provider_name))
          .filter(Boolean)
      : [];

  for (const code of WATCH_REGION_CODES) {
    const region = results[code];
    if (!region) continue;
    out[code] = {
      link: region.link || null,
      flatrate: bucket(region, 'flatrate'),
      free: bucket(region, 'free'),
      ads: bucket(region, 'ads'),
      rent: bucket(region, 'rent'),
      buy: bucket(region, 'buy'),
    };
  }
  return out;
}

/** Compact similar/recommended titles used by the "Similar movies" section. */
function normalizeSimilar(results: any[], mediaType: 'movie' | 'tv') {
  return (Array.isArray(results) ? results : [])
    .slice(0, 8)
    .map((item: any) => ({
      id: item?.id,
      title: mediaType === 'tv' ? item?.name || item?.title : item?.title || item?.name,
      posterUrl: item?.poster_path ? `${TMDB_IMAGE_BASE}${item.poster_path}` : '',
      year: Number(String(item?.release_date || item?.first_air_date || '').slice(0, 4)) || null,
      rating: Math.round((Number(item?.vote_average) || 0) * 10) / 10,
      mediaType,
    }))
    .filter((item: any) => item.id && item.title);
}


/** fetch() with an abort timeout so stalled TMDB connections never hang the UI */
async function fetchWithTimeout(url: string): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TMDB_TIMEOUT_MS);
  try {
    return await fetch(url, { signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

// TMDB Genre ID Mappings
export const MOVIE_GENRE_MAP: Record<string, number> = {
  action: 28,
  'sci-fi': 878,
  drama: 18,
  thriller: 53,
  adventure: 12,
  animation: 16,
  crime: 80,
  comedy: 35,
  horror: 27,
  fantasy: 14,
  romance: 10749,
  mystery: 9648,
};

export const TV_GENRE_MAP: Record<string, number> = {
  action: 10759,
  'sci-fi': 10765,
  drama: 18,
  animation: 16,
  comedy: 35,
  crime: 80,
  mystery: 9648,
};

// YouTube Full Movies & Blockbuster Trailer Keys
const POPULAR_YOUTUBE_KEYS = [
  'YoHD9XEInc0', // Inception / Action
  'Way9Dexny3w', // Dune / Sci-Fi
  'uYPbbksJxIg', // Oppenheimer
  'TcMBFSGVi1c', // Avengers / Marvel
  '8Qn_spdM5Zg', // Interstellar
  'd9MyW72ELq0', // Avatar
  'EXeTwQWrcwY', // The Dark Knight
  'qEVUtrk8_B4', // John Wick
  'hEJnMQGLa88', // Spider-Man
  'a8Gx8wiNbs8', // Transformers
];

// Live Real-Time Top Rated IMDb Movies (Sorted from Highest Rating #1 to Lowest)
export const fetchTMDBTopRatedMovies = async (page = 1, genre = 'all', search = '') => {
  try {
    let url = `${TMDB_BASE_URL}/movie/top_rated?api_key=${TMDB_API_KEY}&page=${page}`;

    if (search && search.trim()) {
      url = `${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(search.trim())}&page=${page}`;
    } else if (genre && genre !== 'all') {
      const genreId = MOVIE_GENRE_MAP[genre.toLowerCase()];
      if (genreId) {
        url = `${TMDB_BASE_URL}/discover/movie?api_key=${TMDB_API_KEY}&with_genres=${genreId}&sort_by=vote_average.desc&vote_count.gte=300&page=${page}`;
      }
    }

    const res = await fetch(url);
    const data = await res.json();
    if (data && data.results) {
      const mapped = data.results.map((m: any, index: number) => ({
        _id: m.id.toString(),
        tmdbId: m.id.toString(),
        title: m.title,
        slug: (m.title || 'movie').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + `-${m.id}`,
        storyline: m.overview || 'Top Rated IMDb Blockbuster Movie ready to stream in HD.',
        posterUrl: m.poster_path ? `${TMDB_IMAGE_BASE}${m.poster_path}` : 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=500&q=80',
        bannerUrl: m.backdrop_path ? `${TMDB_IMAGE_ORIGINAL}${m.backdrop_path}` : `${TMDB_IMAGE_BASE}${m.poster_path}`,
        trailerUrl: `https://www.youtube.com/embed/${POPULAR_YOUTUBE_KEYS[index % POPULAR_YOUTUBE_KEYS.length]}`,
        releaseYear: m.release_date ? parseInt(m.release_date.split('-')[0]) : 2024,
        runtimeMinutes: 120 + ((m.id || index) % 45),
        ratingAverage: Math.round((m.vote_average || 8.0) * 10) / 10,
        ratingCount: m.vote_count || 500,
        type: 'movie',
        genres: [{ name: genre !== 'all' ? genre : 'Top IMDb', slug: genre }],
      }));

      // Sort strictly in descending order of rating so #1 has the highest rating
      return mapped.sort((a: any, b: any) => (b.ratingAverage || 0) - (a.ratingAverage || 0));
    }
    return [];
  } catch (err) {
    console.error('TMDB Top Rated Fallback error:', err);
    return [];
  }
};

// Live Real-Time Auto-Update: Fetch Newly Released & Trending Daily Movies
export const fetchTMDBPopularMovies = async (page = 1, genre = 'all', search = '') => {
  try {
    let url = `${TMDB_BASE_URL}/movie/now_playing?api_key=${TMDB_API_KEY}&page=${page}`;

    if (search && search.trim()) {
      url = `${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(search.trim())}&page=${page}`;
    } else if (genre && genre !== 'all') {
      const genreId = MOVIE_GENRE_MAP[genre.toLowerCase()];
      if (genreId) {
        url = `${TMDB_BASE_URL}/discover/movie?api_key=${TMDB_API_KEY}&with_genres=${genreId}&sort_by=popularity.desc&page=${page}`;
      }
    }

    const res = await fetch(url);
    const data = await res.json();
    if (data && data.results) {
      return data.results.map((m: any, index: number) => ({
        _id: m.id.toString(),
        tmdbId: m.id.toString(),
        title: m.title,
        slug: (m.title || 'movie').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + `-${m.id}`,
        storyline: m.overview || 'Live TMDB Blockbuster Movie ready to stream in HD.',
        posterUrl: m.poster_path ? `${TMDB_IMAGE_BASE}${m.poster_path}` : 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=500&q=80',
        bannerUrl: m.backdrop_path ? `${TMDB_IMAGE_ORIGINAL}${m.backdrop_path}` : `${TMDB_IMAGE_BASE}${m.poster_path}`,
        trailerUrl: `https://www.youtube.com/embed/${POPULAR_YOUTUBE_KEYS[index % POPULAR_YOUTUBE_KEYS.length]}`,
        releaseYear: m.release_date ? parseInt(m.release_date.split('-')[0]) : 2024,
        runtimeMinutes: 120 + ((m.id || index) % 45),
        ratingAverage: Math.round((m.vote_average || 8.0) * 10) / 10,
        ratingCount: m.vote_count || 500,
        type: 'movie',
        genres: [{ name: genre !== 'all' ? genre : 'Popular', slug: genre }],
      }));
    }
    return [];
  } catch (err) {
    console.error('TMDB Popular Fallback error:', err);
    return [];
  }
};

// Live Real-Time Auto-Update: Fetch Newly Aired & Trending TV Series
export const fetchTMDBPopularTvShows = async (page = 1, genre = 'all', search = '') => {
  try {
    let url = `${TMDB_BASE_URL}/tv/on_the_air?api_key=${TMDB_API_KEY}&page=${page}`;

    if (search && search.trim()) {
      url = `${TMDB_BASE_URL}/search/tv?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(search.trim())}&page=${page}`;
    } else if (genre && genre !== 'all') {
      const genreId = TV_GENRE_MAP[genre.toLowerCase()];
      if (genreId) {
        url = `${TMDB_BASE_URL}/discover/tv?api_key=${TMDB_API_KEY}&with_genres=${genreId}&sort_by=popularity.desc&page=${page}`;
      }
    }

    const res = await fetch(url);
    const data = await res.json();
    if (data && data.results) {
      return data.results.map((t: any) => ({
        _id: t.id.toString(),
        tmdbId: t.id.toString(),
        name: t.name,
        slug: (t.name || 'tv-series').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + `-${t.id}`,
        storyline: t.overview || 'Popular Live TMDB TV Series with multi-server streams.',
        posterUrl: t.poster_path ? `${TMDB_IMAGE_BASE}${t.poster_path}` : 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?auto=format&fit=crop&w=500&q=80',
        bannerUrl: t.backdrop_path ? `${TMDB_IMAGE_ORIGINAL}${t.backdrop_path}` : `${TMDB_IMAGE_BASE}${t.poster_path}`,
        firstAirYear: t.first_air_date ? parseInt(t.first_air_date.split('-')[0]) : 2024,
        numberOfSeasons: 1,
        ratingAverage: Math.round((t.vote_average || 8.0) * 10) / 10,
        ratingCount: t.vote_count || 400,
        type: 'tv',
        genres: [{ name: genre !== 'all' ? genre : 'Popular', slug: genre }],
      }));
    }
    return [];
  } catch (err) {
    console.error('TMDB TV Popular Fallback error:', err);
    return [];
  }
};

// Global Live New Release Auto-Sync (Pulls trending day + now playing)
export const fetchTMDBRealtimeNewReleases = async () => {
  try {
    const [moviesRes, tvRes] = await Promise.all([
      fetch(`${TMDB_BASE_URL}/trending/movie/day?api_key=${TMDB_API_KEY}`),
      fetch(`${TMDB_BASE_URL}/trending/tv/day?api_key=${TMDB_API_KEY}`)
    ]);

    const moviesData = await moviesRes.json();
    const tvData = await tvRes.json();

    const moviesList = (moviesData.results || []).slice(0, 20).map((m: any) => ({
      _id: m.id.toString(),
      tmdbId: m.id.toString(),
      title: m.title,
      slug: (m.title || 'movie').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + `-${m.id}`,
      storyline: m.overview || 'Live New Release Movie in HD.',
      posterUrl: m.poster_path ? `${TMDB_IMAGE_BASE}${m.poster_path}` : '',
      bannerUrl: m.backdrop_path ? `${TMDB_IMAGE_ORIGINAL}${m.backdrop_path}` : `${TMDB_IMAGE_BASE}${m.poster_path}`,
      releaseYear: m.release_date ? parseInt(m.release_date.split('-')[0]) : 2024,
      runtimeOrSeasons: '135min',
      ratingAverage: Math.round((m.vote_average || 8.0) * 10) / 10,
      type: 'movie' as const,
    }));

    const tvList = (tvData.results || []).slice(0, 20).map((t: any) => ({
      _id: t.id.toString(),
      tmdbId: t.id.toString(),
      title: t.name,
      slug: (t.name || 'tv-show').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + `-${t.id}`,
      storyline: t.overview || 'Live New Release TV Series in HD.',
      posterUrl: t.poster_path ? `${TMDB_IMAGE_BASE}${t.poster_path}` : '',
      bannerUrl: t.backdrop_path ? `${TMDB_IMAGE_ORIGINAL}${t.backdrop_path}` : `${TMDB_IMAGE_BASE}${t.poster_path}`,
      releaseYear: t.first_air_date ? parseInt(t.first_air_date.split('-')[0]) : 2024,
      runtimeOrSeasons: '1 Season',
      ratingAverage: Math.round((t.vote_average || 8.0) * 10) / 10,
      type: 'tv' as const,
    }));

    return { movies: moviesList, tv: tvList };
  } catch (e) {
    console.error('Realtime sync error:', e);
    return { movies: [], tv: [] };
  }
};

export const searchTMDBMulti = async (query: string, limit = 6) => {
  if (!query || !query.trim()) return [];
  try {
    const res = await fetch(
      `${TMDB_BASE_URL}/search/multi?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query.trim())}&page=1`
    );
    const data = await res.json();
    if (data && Array.isArray(data.results)) {
      return data.results
        .filter((item: any) => item.media_type === 'movie' || item.media_type === 'tv')
        .slice(0, limit)
        .map((item: any) => {
          const isTv = item.media_type === 'tv';
          const title = isTv ? item.name : item.title;
          const year = isTv
            ? item.first_air_date ? item.first_air_date.split('-')[0] : '2024'
            : item.release_date ? item.release_date.split('-')[0] : '2024';
          const slug = (title || 'title').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + `-${item.id}`;
          
          return {
            id: item.id.toString(),
            title: title || 'Untitled',
            slug,
            type: item.media_type as 'movie' | 'tv',
            year: year || '2024',
            rating: item.vote_average ? Math.round(item.vote_average * 10) / 10 : 8.0,
            posterUrl: item.poster_path
              ? `${TMDB_IMAGE_BASE}${item.poster_path}`
              : 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=300&q=80',
          };
        });
    }
    return [];
  } catch (err) {
    console.error('searchTMDBMulti error:', err);
    return [];
  }
};

export const fetchTMDBMovieDetail = async (idOrSlug: string) => {
  try {
    const extractedTmdbId = idOrSlug.split('-').pop();
    if (!extractedTmdbId || isNaN(Number(extractedTmdbId))) return null;
    const targetId = extractedTmdbId;

    const res = await fetchWithTimeout(
      `${TMDB_BASE_URL}/movie/${targetId}?api_key=${TMDB_API_KEY}&append_to_response=videos,credits,similar,watch/providers`
    );
    const data = await res.json();
    if (!data || !data.id) return null;

    const videos = data.videos?.results || [];
    const trailer = videos.find((v: any) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser' || v.type === 'Clip'));
    
    const youtubeKey = trailer?.key || POPULAR_YOUTUBE_KEYS[Math.abs(parseInt(targetId || '0')) % POPULAR_YOUTUBE_KEYS.length];
    const youtubeUrl = `https://www.youtube.com/embed/${youtubeKey}`;

    return {
      _id: data.id ? data.id.toString() : targetId,
      tmdbId: data.id ? data.id.toString() : targetId,
      title: data.title || 'Featured Movie',
      slug: (data.title || 'featured-movie').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + `-${data.id}`,
      storyline: data.overview || 'No storyline available.',
      posterUrl: data.poster_path ? `${TMDB_IMAGE_BASE}${data.poster_path}` : '',
      bannerUrl: data.backdrop_path ? `${TMDB_IMAGE_ORIGINAL}${data.backdrop_path}` : '',
      trailerUrl: youtubeUrl,
      videoUrl: youtubeUrl,
      releaseYear: data.release_date ? parseInt(data.release_date.split('-')[0]) : 2024,
      releaseDate: data.release_date || null,
      status: data.status || '',
      tagline: data.tagline || '',
      runtimeMinutes: data.runtime || 128,
      ratingAverage: Math.round((data.vote_average || 8.0) * 10) / 10,
      ratingCount: data.vote_count || 1200,
      country: data.production_countries?.[0]?.name || 'United States',
      productionCompanies: data.production_companies?.map((c: any) => c.name).filter(Boolean) || [],
      genres: data.genres?.map((g: any) => g.name) || ['Action', 'Sci-Fi'],
      credits: data.credits || {},
      watchProviders: normalizeWatchProviders(data['watch/providers']),
      similar: normalizeSimilar(data.similar?.results || data.recommendations?.results, 'movie'),
      hasOfficialTrailer: Boolean(trailer),
    };
  } catch (err) {
    console.error('TMDB Direct Detail Fallback error:', err);
    return null;
  }
};

export const fetchTMDBTvShowDetail = async (idOrSlug: string) => {
  try {
    const extractedTmdbId = idOrSlug.split('-').pop();
    if (!extractedTmdbId || isNaN(Number(extractedTmdbId))) return null;
    const targetId = extractedTmdbId;

    const res = await fetchWithTimeout(
      `${TMDB_BASE_URL}/tv/${targetId}?api_key=${TMDB_API_KEY}&append_to_response=credits,videos,similar,watch/providers`
    );
    const data = await res.json();
    if (!data || !data.id) return null;

    const videos = data.videos?.results || [];
    const trailer = videos.find((v: any) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser' || v.type === 'Clip'));

    return {
      _id: data.id.toString(),
      tmdbId: data.id.toString(),
      name: data.name,
      slug: (data.name || 'tv-show').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + `-${data.id}`,
      storyline: data.overview || 'No storyline available.',
      posterUrl: data.poster_path ? `${TMDB_IMAGE_BASE}${data.poster_path}` : '',
      bannerUrl: data.backdrop_path ? `${TMDB_IMAGE_ORIGINAL}${data.backdrop_path}` : '',
      trailerUrl: trailer?.key ? `https://www.youtube.com/embed/${trailer.key}` : 'https://www.youtube.com/embed/YoHD9XEInc0',
      firstAirYear: data.first_air_date ? parseInt(data.first_air_date.split('-')[0]) : 2024,
      firstAirDate: data.first_air_date || null,
      status: data.status || 'Returning Series',
      numberOfSeasons: data.number_of_seasons || 1,
      numberOfEpisodes: data.number_of_episodes || 10,
      ratingAverage: Math.round((data.vote_average || 8.0) * 10) / 10,
      ratingCount: data.vote_count || 500,
      country: data.origin_country?.[0] || 'US',
      genres: data.genres?.map((g: any) => g.name) || ['Action', 'Drama'],
      credits: data.credits || {},
      watchProviders: normalizeWatchProviders(data['watch/providers']),
      similar: normalizeSimilar(data.similar?.results || data.recommendations?.results, 'tv'),
      hasOfficialTrailer: Boolean(trailer),
    };
  } catch (err) {
    console.error('TMDB TV Show Detail Fallback error:', err);
    return null;
  }
};

/**
 * Fetches the episode count for a single season of a TV show.
 * Returns null when the season can't be resolved (caller should fall back).
 */
export const fetchTMDBTvSeasonEpisodeCount = async (
  id: string | number,
  season: number
): Promise<number | null> => {
  try {
    const res = await fetchWithTimeout(`${TMDB_BASE_URL}/tv/${id}/season/${season}?api_key=${TMDB_API_KEY}`);
    const data = await res.json();
    if (Array.isArray(data?.episodes) && data.episodes.length > 0) {
      return data.episodes.length;
    }
    if (typeof data?.episode_count === 'number' && data.episode_count > 0) {
      return data.episode_count;
    }
    return null;
  } catch (err) {
    console.error('TMDB TV Season fetch error:', err);
    return null;
  }
};

export interface TMDBSeasonEpisode {
  episode_number: number;
  name: string;
  overview: string;
  still_path: string | null;
  runtime: number | null;
  vote_average: number;
  air_date: string | null;
}

export interface TMDBSeasonDetail {
  name: string;
  overview: string;
  episodes: TMDBSeasonEpisode[];
}

/**
 * Fetches full season details (episode list + overview) from TMDB.
 * Returns null when the season can't be resolved.
 */
export const fetchTMDBTvSeason = async (
  id: string | number,
  season: number
): Promise<TMDBSeasonDetail | null> => {
  try {
    const res = await fetchWithTimeout(`${TMDB_BASE_URL}/tv/${id}/season/${season}?api_key=${TMDB_API_KEY}`);
    const data = await res.json();
    // null means the fetch/parse failed; an empty array is a legitimately empty (e.g. unaired) season
    if (!data || typeof data !== 'object' || data.success === false) return null;
    const rawEpisodes = Array.isArray(data.episodes) ? data.episodes : [];

    const episodes: TMDBSeasonEpisode[] = rawEpisodes.map((ep: any) => ({
      episode_number: ep.episode_number,
      name: ep.name || `Episode ${ep.episode_number}`,
      overview: ep.overview || '',
      still_path: ep.still_path ?? null,
      runtime: ep.runtime ?? null,
      vote_average: typeof ep.vote_average === 'number' ? ep.vote_average : 0,
      air_date: ep.air_date ?? null,
    }));

    return {
      name: data.name || `Season ${season}`,
      overview: data.overview || '',
      episodes,
    };
  } catch (err) {
    console.error('TMDB TV Season fetch error:', err);
    return null;
  }
};
