import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CategoryPageShell } from '@/components/CategoryPageShell';
import {
  buildCategoryMetadata,
  buildCategoryBreadcrumb,
  buildCategoryCollectionJsonLd,
} from '@/utils/categorySeo';
import { fetchCollectionItems } from '@/utils/collectionData';
import type { CollectionSource } from '@/data/collections';

const SLUG = 'animated-movies';
const CANONICAL_PATH = `/${SLUG}`;
const HEADING = 'Animated Movies for Every Age';

const CONFIG: { title: string; description: string; keywords: string[] } = {
  title: 'Animated Movies — Watch Animation Films Free | MovieVerse Pro',
  description: 'Watch animated movies online free in HD. Stream family animation, anime films and adult animation from studios around the world on MovieVerse Pro.',
  keywords: ['animated movies', 'animation movies', 'watch animated movies free', 'best animated films', 'anime movies', 'cartoon movies'],
};

const SOURCE: CollectionSource = {
  kind: 'discover',
  media: 'movie',
  params: { with_genres: '16', sort_by: 'popularity.desc', 'vote_count.gte': '50' },
};

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return buildCategoryMetadata({
    title: CONFIG.title,
    description: CONFIG.description,
    keywords: CONFIG.keywords,
    canonicalPath: CANONICAL_PATH,
    heading: HEADING,
    breadcrumbLabel: 'Animated Movies',
  });
}

export default async function AnimatedMoviesPage() {
  const items = await fetchCollectionItems(SOURCE, 48);
  if (!items || items.length === 0) {
    notFound();
  }

  const jsonLd = [
    buildCategoryBreadcrumb({
      breadcrumbLabel: 'Animated Movies',
      canonicalPath: CANONICAL_PATH,
      categoryHome: 'genres',
    }),
    buildCategoryCollectionJsonLd({
      heading: HEADING,
      description: CONFIG.description,
      canonicalPath: CANONICAL_PATH,
      itemCount: items.length,
      items: items.map((item) => ({ title: item.title, href: item.href })),
    }),
  ];

  const relatedLinks = [
    { label: 'Comedy Movies', href: '/collections/comedy-movies' },
    { label: 'Family Movies', href: '/collections/animated-movies' },
    { label: 'Action Movies', href: '/collections/action-movies' },
    { label: 'Movies to Watch', href: '/collections/movies-for-watch' },
  ];

  return (
    <CategoryPageShell
      jsonLd={jsonLd}
      heading={HEADING}
      description={CONFIG.description}
      canonicalPath={CANONICAL_PATH}
      breadcrumbLabel="Animated Movies"
      categoryHome="genres"
      items={items}
      relatedLinks={relatedLinks}
      relatedTitle="Explore more animation collections"
    />
  );
}
