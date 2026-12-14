import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { trimDesc } from '@/lib/seo';
import { resolveMovieDetail } from '@/utils/mediaDetail';
import { summarizeProviders } from '@/utils/providerNames';
import { buildMediaMetadata } from '@/utils/programmaticSeo';
import MovieDetailClient from './_components/MovieDetailClient';

export const runtime = 'nodejs';

type Params = Promise<{ id: string }> | { id: string };

async function resolveParams(params: Params) {
  const resolved = await params;
  return resolved;
}

/** Build Movie JSON-LD structured data from movie detail. */
function buildMovieJsonLd(movie: any): Record<string, unknown> {
  const cast = Array.isArray(movie.credits?.cast)
    ? movie.credits.cast.slice(0, 5).map((c: any) => c.name).filter(Boolean)
    : [];

  const ratingValue = Number(movie.vote_average) || 0;
  const ratingCount = Number(movie.vote_count) || 0;

  const json: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Movie',
    name: movie.title,
    description: movie.storyline || movie.overview || '',
    url: `/movie/${movie.slug || String(movie.id)}`,
    image: [movie.posterUrl, movie.bannerUrl].filter(Boolean),
  };

  // datePublished if available
  if (movie.releaseDate) {
    json['datePublished'] = movie.releaseDate;
  }

  // genres
  if (Array.isArray(movie.genres) && movie.genres.length > 0) {
    json.genre = movie.genres.map((g: any) => typeof g === 'string' ? g : g.name);
  }

  // top 5 actors
  if (cast.length > 0) {
    json.actor = cast.slice(0, 5).map((name: string) => ({ '@type': 'Person', name }));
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

  // runtime
  if (movie.runtime) {
    json.duration = `PT${movie.runtime}M`;
  }

  return json;
}

/** Build BreadcrumbList JSON-LD for movie detail pages. */
function buildMovieBreadcrumb(movie: any): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.movieversepro.xyz/' },
      { '@type': 'ListItem', position: 2, name: 'Movies', item: 'https://www.movieversepro.xyz/trending' },
      { '@type': 'ListItem', position: 3, name: movie.title, item: `/movie/${movie.slug || String(movie.id)}` },
    ],
  };
}

/** Build FAQPage JSON-LD from movie detail FAQ data. */
function buildMovieFaq(movie: any): Record<string, unknown> {
  const cast = Array.isArray(movie.credits?.cast)
    ? movie.credits.cast.slice(0, 3).map((member: any) => member?.name).filter(Boolean)
    : [];

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `Where can I watch ${movie.title} online?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Check the Where to Watch section for official streaming, rent and buy options in the USA, UK, India and Bangladesh. Availability can change by region and over time.`,
        },
      },
      {
        '@type': 'Question',
        name: `When was ${movie.title} released?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: movie.releaseDate
            ? `${movie.title} was released on ${movie.releaseDate}.`
            : `${movie.title} was released in ${movie.releaseYear || 2026}.`,
        },
      },
      {
        '@type': 'Question',
        name: `Who stars in ${movie.title}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text:
            cast.length > 0
              ? `${movie.title} stars ${cast.join(', ')}.`
              : `Cast information for ${movie.title} is listed on this page.`,
        },
      },
    ],
  };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  try {
    const { id } = await resolveParams(params);
    const movie = await resolveMovieDetail(String(id));
    if (!movie) return { title: 'Movie not found — MovieVerse Pro' };

    const releaseYear = movie.releaseYear || 2026;
    const canonicalPath = `/movie/${movie.slug || String(id)}`;
    const cast = Array.isArray(movie.credits?.cast)
      ? movie.credits.cast.slice(0, 3).map((member: any) => member?.name).filter(Boolean)
      : [];
    const genres = Array.isArray(movie.genres)
      ? movie.genres.map((genre: any) => (typeof genre === 'string' ? genre : genre?.name)).filter(Boolean)
      : [];

    const trimmedDescription = trimDesc(movie.storyline || movie.overview || '', 155);
    const providers = summarizeProviders(movie.watchProviders);

    const meta = buildMediaMetadata({
      mediaType: 'movie',
      title: movie.title || 'Featured Movie',
      year: releaseYear,
      description: trimmedDescription,
      posterUrl: movie.bannerUrl || movie.posterUrl,
      canonicalPath,
      cast,
      genres,
      platforms: providers.platforms,
      netflixRegions: providers.netflixRegions,
      hasProviderData: providers.hasProviderData,
      rating: Number(movie.ratingAverage) || 0,
    });

    // Note: JSON-LD data (Movie, BreadcrumbList, FAQPage) is rendered
    // in the MovieDetailClient component using the same movie data,
    // ensuring server/client consistency.
    // The structured data objects are available below for reference;
    // MovieDetailClient builds them from the identical movie payload.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const _movieJsonLd = buildMovieJsonLd(movie);
    const _breadcrumbJsonLd = buildMovieBreadcrumb(movie);
    const _faqJsonLd = buildMovieFaq(movie);

    return meta;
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

  return <MovieDetailClient movie={movie} params={{ id: String(id) }} />;
}
