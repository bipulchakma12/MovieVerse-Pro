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

const SLUG = 'horror-movies';
const CANONICAL_PATH = `/${SLUG}`;
const HEADING = 'Horror Movies — Stream the Scariest Films';

const CONFIG: { title: string; description: string; keywords: string[] } = {
  title: 'Horror Movies — Watch Scary Films Online Free | MovieVerse Pro',
  description: 'Watch horror movies online free in HD. Stream supernatural scares, slashers, psychological horror and found footage on MovieVerse Pro.',
  keywords: ['horror movies', 'scary movies', 'horror films', 'watch horror movies free', 'best horror movies', 'horror streaming', 'scary films online'],
};

const SOURCE: CollectionSource = {
  kind: 'discover',
  media: 'movie',
  params: { with_genres: '27', sort_by: 'popularity.desc', 'vote_count.gte': '50' },
};

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return buildCategoryMetadata({
    title: CONFIG.title,
    description: CONFIG.description,
    keywords: CONFIG.keywords,
    canonicalPath: CANONICAL_PATH,
    heading: HEADING,
    breadcrumbLabel: 'Horror Movies',
  });
}

export default async function HorrorMoviesPage() {
  const items = await fetchCollectionItems(SOURCE, 48);
  if (!items || items.length === 0) {
    notFound();
  }

  const jsonLd = [
    buildCategoryBreadcrumb({
      breadcrumbLabel: 'Horror Movies',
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
    { label: 'Scary Movies', href: '/collections/scary-movies' },
    { label: 'Zombie Movies', href: '/collections/zombie-movies' },
    { label: 'Action Movies', href: '/collections/action-movies' },
    { label: 'Movies to Watch', href: '/collections/movies-for-watch' },
  ];

  return (
    <CategoryPageShell
      jsonLd={jsonLd}
      heading={HEADING}
      description={CONFIG.description}
      canonicalPath={CANONICAL_PATH}
      breadcrumbLabel="Horror Movies"
      categoryHome="genres"
      items={items}
      relatedLinks={relatedLinks}
      relatedTitle="Explore more horror collections"
    />
  );
}
