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

const SLUG = 'tamil-movies';
const CANONICAL_PATH = `/${SLUG}`;
const HEADING = 'Tamil Movies — Kollywood Releases';

const CONFIG: { title: string; description: string; keywords: string[] } = {
  title: 'Tamil Movies — Watch Tamil Films Online Free | MovieVerse Pro',
  description: 'Watch Tamil movies online free in HD. Stream the latest Kollywood action, thriller and drama releases on MovieVerse Pro.',
  keywords: ['tamil movies', 'new tamil movies', 'watch tamil movies free', 'kollywood movies', 'latest tamil films', 'tamil cinema online'],
};

const SOURCE: CollectionSource = {
  kind: 'discover',
  media: 'movie',
  params: { with_original_language: 'ta', sort_by: 'popularity.desc', 'vote_count.gte': '20' },
};

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return buildCategoryMetadata({
    title: CONFIG.title,
    description: CONFIG.description,
    keywords: CONFIG.keywords,
    canonicalPath: CANONICAL_PATH,
    heading: HEADING,
    breadcrumbLabel: 'Tamil Movies',
  });
}

export default async function TamilMoviesPage() {
  const items = await fetchCollectionItems(SOURCE, 48);
  if (!items || items.length === 0) {
    notFound();
  }

  const jsonLd = [
    buildCategoryBreadcrumb({
      breadcrumbLabel: 'Tamil Movies',
      canonicalPath: CANONICAL_PATH,
      categoryHome: 'languages',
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
    { label: 'New Tamil Movies', href: '/collections/movies-tamil-new' },
    { label: 'Tollywood Movies', href: '/collections/tollywood-movies' },
    { label: 'New Hindi Movies', href: '/collections/movies-hindi-new' },
    { label: 'Action Movies', href: '/collections/action-movies' },
  ];

  return (
    <CategoryPageShell
      jsonLd={jsonLd}
      heading={HEADING}
      description={CONFIG.description}
      canonicalPath={CANONICAL_PATH}
      breadcrumbLabel="Tamil Movies"
      categoryHome="languages"
      items={items}
      relatedLinks={relatedLinks}
      relatedTitle="Explore more Tamil cinema collections"
    />
  );
}
