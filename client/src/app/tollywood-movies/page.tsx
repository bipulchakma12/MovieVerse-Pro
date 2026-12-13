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

const SLUG = 'tollywood-movies';
const CANONICAL_PATH = `/${SLUG}`;
const HEADING = 'Tollywood Movies — Telugu Blockbusters';

const CONFIG: { title: string; description: string; keywords: string[] } = {
  title: 'Tollywood Movies — Watch Telugu Films Online Free | MovieVerse Pro',
  description: 'Watch Tollywood movies online free in HD. Stream the biggest Telugu films, mass action entertainers and family dramas on MovieVerse Pro.',
  keywords: ['tollywood movies', 'telugu movies', 'watch telugu movies free', 'new telugu movies', 'tollywood films', 'telugu cinema online'],
};

const SOURCE: CollectionSource = {
  kind: 'discover',
  media: 'movie',
  params: { with_original_language: 'te', sort_by: 'popularity.desc', 'vote_count.gte': '20' },
};

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return buildCategoryMetadata({
    title: CONFIG.title,
    description: CONFIG.description,
    keywords: CONFIG.keywords,
    canonicalPath: CANONICAL_PATH,
    heading: HEADING,
    breadcrumbLabel: 'Tollywood Movies',
  });
}

export default async function TollywoodMoviesPage() {
  const items = await fetchCollectionItems(SOURCE, 48);
  if (!items || items.length === 0) {
    notFound();
  }

  const jsonLd = [
    buildCategoryBreadcrumb({
      breadcrumbLabel: 'Tollywood Movies',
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
    { label: 'New Telugu Movies', href: '/collections/new-telugu-movies' },
    { label: 'New Hindi Movies', href: '/collections/movies-hindi-new' },
    { label: 'New Tamil Movies', href: '/collections/movies-tamil-new' },
    { label: 'Action Movies', href: '/collections/action-movies' },
  ];

  return (
    <CategoryPageShell
      jsonLd={jsonLd}
      heading={HEADING}
      description={CONFIG.description}
      canonicalPath={CANONICAL_PATH}
      breadcrumbLabel="Tollywood Movies"
      categoryHome="languages"
      items={items}
      relatedLinks={relatedLinks}
      relatedTitle="Explore more Telugu cinema collections"
    />
  );
}
