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

const SLUG = 'romance-movies';
const CANONICAL_PATH = `/${SLUG}`;
const HEADING = 'Romance Movies — Love Stories to Stream';

const CONFIG: { title: string; description: string; keywords: string[] } = {
  title: 'Romance Movies — Watch Love Films Online Free | MovieVerse Pro',
  description: 'Watch romance movies online free in HD. Stream romantic dramas, rom-coms and timeless love stories on MovieVerse Pro.',
  keywords: ['romance movies', 'romantic movies', 'love movies', 'watch romance movies free', 'romantic films', 'rom-coms'],
};

const SOURCE: CollectionSource = {
  kind: 'discover',
  media: 'movie',
  params: { with_genres: '10749', sort_by: 'popularity.desc', 'vote_count.gte': '50' },
};

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return buildCategoryMetadata({
    title: CONFIG.title,
    description: CONFIG.description,
    keywords: CONFIG.keywords,
    canonicalPath: CANONICAL_PATH,
    heading: HEADING,
    breadcrumbLabel: 'Romance Movies',
  });
}

export default async function RomanceMoviesPage() {
  const items = await fetchCollectionItems(SOURCE, 48);
  if (!items || items.length === 0) {
    notFound();
  }

  const jsonLd = [
    buildCategoryBreadcrumb({
      breadcrumbLabel: 'Romance Movies',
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
    { label: 'Old Movies', href: '/collections/old-movies' },
    { label: 'Movies to Watch', href: '/collections/movies-for-watch' },
    { label: 'New Movies', href: '/collections/new-movies' },
  ];

  return (
    <CategoryPageShell
      jsonLd={jsonLd}
      heading={HEADING}
      description={CONFIG.description}
      canonicalPath={CANONICAL_PATH}
      breadcrumbLabel="Romance Movies"
      categoryHome="genres"
      items={items}
      relatedLinks={relatedLinks}
      relatedTitle="Explore more romance collections"
    />
  );
}
