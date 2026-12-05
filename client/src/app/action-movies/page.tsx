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

const SLUG = 'action-movies';
const CANONICAL_PATH = `/${SLUG}`;
const HEADING = 'Action Movies — Explosive Films to Stream';

const CONFIG: { title: string; description: string; keywords: string[] } = {
  title: 'Action Movies — Watch Action Films Online Free | MovieVerse Pro',
  description: 'Watch action movies online free in HD. Stream superhero blockbusters, martial arts, heists and high-speed thrillers on MovieVerse Pro.',
  keywords: ['action movies', 'best action movies', 'watch action movies free', 'action films', 'action movie streaming', 'superhero movies'],
};

const SOURCE: CollectionSource = {
  kind: 'discover',
  media: 'movie',
  params: { with_genres: '28', sort_by: 'popularity.desc', 'vote_count.gte': '100' },
};

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return buildCategoryMetadata({
    title: CONFIG.title,
    description: CONFIG.description,
    keywords: CONFIG.keywords,
    canonicalPath: CANONICAL_PATH,
    heading: HEADING,
    breadcrumbLabel: 'Action Movies',
  });
}

export default async function ActionMoviesPage() {
  const items = await fetchCollectionItems(SOURCE, 48);
  if (!items || items.length === 0) {
    notFound();
  }

  const jsonLd = [
    buildCategoryBreadcrumb({
      breadcrumbLabel: 'Action Movies',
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
    { label: 'Superhero Movies', href: '/collections/action-movies' },
    { label: 'New Movies', href: '/collections/new-movies' },
    { label: 'Best New Movies', href: '/collections/best-new-movies' },
    { label: 'Movies 2025', href: '/collections/movies-2025' },
  ];

  return (
    <CategoryPageShell
      jsonLd={jsonLd}
      heading={HEADING}
      description={CONFIG.description}
      canonicalPath={CANONICAL_PATH}
      breadcrumbLabel="Action Movies"
      categoryHome="genres"
      items={items}
      relatedLinks={relatedLinks}
      relatedTitle="Explore more action collections"
    />
  );
}
