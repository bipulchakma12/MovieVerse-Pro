import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { resolveMovieDetail } from '@/utils/mediaDetail';
import { buildMediaMetadata } from '@/utils/programmaticSeo';
import { fetchWatchProvidersForTargetMarkets } from '@/utils/watchProviders';
import MovieDetailClient from './_components/MovieDetailClient';

export const runtime = 'nodejs';

type Params = Promise<{ id: string }> | { id: string };

async function resolveParams(params: Params) {
  const resolved = await params;
  return resolved;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  try {
    const { id } = await resolveParams(params);
    const movie = await resolveMovieDetail(String(id));
    if (!movie) return { title: 'Movie not found — MovieVerse Pro' };

    const releaseYear = movie.releaseYear || 2026;
    const canonicalPath = `/movie/${movie.slug || String(id)}`;

    return buildMediaMetadata({
      mediaType: 'movie',
      title: movie.title || 'Featured Movie',
      year: releaseYear,
      description: movie.storyline || movie.overview || '',
      posterUrl: movie.bannerUrl || movie.posterUrl,
      canonicalPath,
    });
  } catch {
    return { title: 'MovieVerse Pro — Watch Movies Online' };
  }
}

export default async function MovieDetailsPage({ params }: { params: Params }) {
  const { id } = await resolveParams(params);
  const movie = await resolveMovieDetail(String(id));
  if (!movie) {
    notFound();
  }

  const tmdbId = movie.tmdbId || String(id).split('-').pop();
  const providers = tmdbId
    ? await fetchWatchProvidersForTargetMarkets('movie', tmdbId)
    : undefined;

  return <MovieDetailClient movie={movie} params={{ id: String(id) }} providers={providers} />;
}
