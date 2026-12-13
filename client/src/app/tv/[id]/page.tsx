import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { resolveTvShowDetail } from '@/utils/mediaDetail';
import { buildMediaMetadata } from '@/utils/programmaticSeo';
import { fetchWatchProvidersForTargetMarkets } from '@/utils/watchProviders';
import TvDetailClient from './_components/TvDetailClient';

export const runtime = 'nodejs';

type Params = Promise<{ id: string }> | { id: string };

async function resolveParams(params: Params) {
  return await params;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  try {
    const { id } = await resolveParams(params);
    const show = await resolveTvShowDetail(String(id));
    if (!show) return { title: 'TV Show not found — MovieVerse Pro' };

    const cast = Array.isArray(show.credits?.cast)
      ? show.credits.cast.slice(0, 3).map((member: any) => member?.name).filter(Boolean)
      : [];
    const genres = Array.isArray(show.genres)
      ? show.genres.map((genre: any) => (typeof genre === 'string' ? genre : genre?.name)).filter(Boolean)
      : [];

    return buildMediaMetadata({
      mediaType: 'tv',
      title: show.name || 'TV Series',
      year: show.firstAirYear || 2026,
      description: show.storyline || show.overview || '',
      posterUrl: show.bannerUrl || show.posterUrl,
      canonicalPath: `/tv/${show.slug || String(id)}`,
      cast,
      genres,
    });
  } catch {
    return { title: 'MovieVerse Pro — Watch TV Shows Online' };
  }
}

export default async function TvShowDetailsPage({ params }: { params: Params }) {
  const { id } = await resolveParams(params);
  const show = await resolveTvShowDetail(String(id));
  if (!show) {
    notFound();
  }

  const tmdbId = show.tmdbId || String(id).split('-').pop();
  const providers = tmdbId ? await fetchWatchProvidersForTargetMarkets('tv', tmdbId) : undefined;

  return <TvDetailClient tvShow={show} params={{ id: String(id) }} providers={providers} />;
}
