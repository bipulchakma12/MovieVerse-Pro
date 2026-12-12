import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { resolveMovieDetail } from '@/utils/mediaDetail';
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

    const releaseYear = movie.releaseYear || 2024;
    const title = `Watch ${movie.title} (${releaseYear}) Full Movie Online HD | MovieVerse Pro`;
    const shortOverview = (movie.storyline || movie.overview || '').slice(0, 140);
    const description = shortOverview
      ? `Watch ${movie.title} (${releaseYear}) in HD on MovieVerse Pro. ${shortOverview}`
      : `Watch ${movie.title} (${releaseYear}) in HD on MovieVerse Pro.`;
    const poster = movie.bannerUrl || movie.posterUrl;
    const canonicalSlug = movie.slug || String(id);
    const canonicalUrl = `https://www.movieversepro.xyz/movie/${canonicalSlug}`;

    return {
      title,
      description,
      keywords: [movie.title, `watch ${movie.title} online`, `${movie.title} HD`, `${movie.title} full movie`, 'free movies online', 'watch movies HD', 'MovieVerse Pro'],
      alternates: {
        canonical: canonicalUrl,
      },
      robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
      openGraph: {
        title,
        description,
        type: 'video.movie',
        url: canonicalUrl,
        siteName: 'MovieVerse Pro',
        images: poster
          ? [{ url: poster, width: 1280, height: 720, alt: `${movie.title} (${releaseYear}) Movie Poster` }]
          : undefined,
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: poster ? [{ url: poster, alt: `${movie.title} (${releaseYear}) Movie Poster` }] : undefined,
      },
    };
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
