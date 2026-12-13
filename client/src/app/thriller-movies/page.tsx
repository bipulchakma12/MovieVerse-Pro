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

const SLUG = 'thriller-movies';
const CANONICAL_PATH = `/${SLUG}`;
const HEADING = 'Thriller Movies — Suspense Films to Stream';

const CONFIG: { title: string; description: string; keywords: string[] } = {
  title: 'Thriller Movies — Watch Thriller Films Online Free | MovieVerse Pro',
  description: 'Watch thriller movies online free in HD. Stream psychological thrillers, crime suspense and mystery films on MovieVerse Pro.',
  keywords: ['thriller movies', 'psychological thriller', 'crime movies', 'mystery movies', 'watch thriller movies free', 'suspense films'],
};

const SOURCE: CollectionSource = {
  kind: 'discover',
  media: 'movie',
  params: { with_genres: '53', sort_by: 'popularity.desc', 'vote_count.gte': '100' },
};

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return buildCategoryMetadata({
    title: CONFIG.title,
    description: CONFIG.description,
    keywords: CONFIG.keywords,
    canonicalPath: CANONICAL_PATH,
    heading: HEADING,
    breadcrumbLabel: 'Thriller Movies',
  });
}

export default async function ThrillerMoviesPage() {
  const items = await fetchCollectionItems(SOURCE, 48);
  if (!items || items.length === 0) {
    notFound();
  }

  const jsonLd = [
    buildCategoryBreadcrumb({
      breadcrumbLabel: 'Thriller Movies',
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
    { label: 'Horror Movies', href: '/collections/horror-movies' },
    { label: 'Crime Movies', href: '/collections/action-movies' },
    { label: 'Mystery Movies', href: '/collections/action-movies' },
    { label: 'Movies to Watch', href: '/collections/movies-for-watch' },
  ];

  return (
    <CategoryPageShell
      jsonLd={jsonLd}
      heading={HEADING}
      description={CONFIG.description}
      canonicalPath={CANONICAL_PATH}
      breadcrumbLabel="Thriller Movies"
      categoryHome="genres"
      items={items}
      relatedLinks={relatedLinks}
      relatedTitle="Explore more thriller collections"
    />
  );
}
