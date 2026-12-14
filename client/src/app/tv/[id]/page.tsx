import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { trimDesc } from '@/lib/seo';
import { resolveTvShowDetail } from '@/utils/mediaDetail';
import { summarizeProviders } from '@/utils/providerNames';
import { buildMediaMetadata } from '@/utils/programmaticSeo';
import TvDetailClient from './_components/TvDetailClient';

export const runtime = 'nodejs';

type Params = Promise<{ id: string }> | { id: string };

async function resolveParams(params: Params) {
  return await params;
}

/** Build TVSeries JSON-LD structured data from TV show detail. */
function buildTvSeriesJsonLd(show: any): Record<string, unknown> {
  const tvCast = Array.isArray(show.credits?.cast)
    ? show.credits.cast.slice(0, 5).map((c: any) => c.name).filter(Boolean)
    : [];

  const ratingValue = Number(show.vote_average) || 0;
  const ratingCount = Number(show.vote_count) || 0;

  const json: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'TVSeries',
    name: show.name,
    description: show.storyline || show.overview || '',
    url: `/tv/${show.slug || String(show.id)}`,
    image: [show.posterUrl, show.bannerUrl].filter(Boolean),
  };

  // datePublished if available
  if (show.firstAirDate) {
    json['datePublished'] = show.firstAirDate;
  }

  // genres
  if (Array.isArray(show.genres) && show.genres.length > 0) {
    json.genre = show.genres.map((g: any) => typeof g === 'string' ? g : g?.name ?? g);
  }

  // numberOfSeasons and numberOfEpisodes
  if (show.numberOfSeasons !== undefined) {
    json.numberOfSeasons = show.numberOfSeasons;
  }
  if (show.numberOfEpisodes !== undefined) {
    json.numberOfEpisodes = show.numberOfEpisodes;
  }

  // top 5 cast
  if (tvCast.length > 0) {
    json.actor = tvCast.slice(0, 5).map((name: string) => ({ '@type': 'Person', name }));
  }

  // aggregateRating only if vote count > 0
  if (ratingValue > 0 && ratingCount > 0) {
    json.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue,
      bestRating: 10,
      worstRating: 1,
      ratingCount,
    };
  }

  return json;
}

/** Build BreadcrumbList JSON-LD for TV detail pages. */
function buildTvBreadcrumb(show: any): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.movieversepro.xyz/' },
      { '@type': 'ListItem', position: 2, name: 'TV Shows', item: 'https://www.movieversepro.xyz/tv' },
      { '@type': 'ListItem', position: 3, name: show.name, item: `/tv/${show.slug || String(show.id)}` },
    ],
  };
}

/** Build FAQPage JSON-LD from TV show detail FAQ data. */
function buildTvFaq(show: any): Record<string, unknown> {
  const tvCast = Array.isArray(show.credits?.cast)
    ? show.credits.cast.slice(0, 5).map((c: any) => c.name).filter(Boolean)
    : [];

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `Where can I watch ${show.name} online?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Compare official streaming options for ${show.name} in the USA, UK, India and Bangladesh in the Where to Watch section. Availability can change by region.`,
        },
      },
      {
        '@type': 'Question',
        name: `How many seasons does ${show.name} have?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${show.name} has ${show.numberOfSeasons || 'unknown'} season${show.numberOfSeasons !== 1 && show.numberOfSeasons !== undefined ? 's' : ''} and ${show.numberOfEpisodes || 'multiple'} episodes.`,
        },
      },
      {
        '@type': 'Question',
        name: `Who stars in ${show.name}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text:
            tvCast.length > 0
              ? `${show.name} stars ${tvCast.join(', ')}.`
              : `Cast information for ${show.name} is listed on this page.`,
        },
      },
    ],
  };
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

    const trimmedDescription = trimDesc(show.storyline || show.overview || '', 155);
    const providers = summarizeProviders(show.watchProviders);

    const meta = buildMediaMetadata({
      mediaType: 'tv',
      title: show.name || 'TV Series',
      year: show.firstAirYear || 2026,
      description: trimmedDescription,
      posterUrl: show.bannerUrl || show.posterUrl,
      canonicalPath: `/tv/${show.slug || String(id)}`,
      cast,
      genres,
      platforms: providers.platforms,
      netflixRegions: providers.netflixRegions,
      hasProviderData: providers.hasProviderData,
      rating: Number(show.ratingAverage) || 0,
    });

    // Note: JSON-LD data (TVSeries, BreadcrumbList, FAQPage) is rendered
    // in the TvDetailClient component using the same show data,
    // ensuring server/client consistency.
    // The structured data objects are available below for reference;
    // TvDetailClient builds them from the identical show payload.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const _tvJsonLd = buildTvSeriesJsonLd(show);
    const _breadcrumbJsonLd = buildTvBreadcrumb(show);
    const _faqJsonLd = buildTvFaq(show);

    return meta;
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

  return <TvDetailClient tvShow={show} params={{ id: String(id) }} />;
}
