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

    return buildMediaMetadata({
      mediaType: 'tv',
      title: show.name || 'TV Series',
      year: show.firstAirYear || 2026,
      description: show.storyline || show.overview || '',
      posterUrl: show.bannerUrl || show.posterUrl,
      canonicalPath: `/tv/${show.slug || String(id)}`,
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
