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

const SLUG = 'telugu-movies';
const CANONICAL_PATH = `/${SLUG}`;
const HEADING = 'Telugu Movies — Latest Tollywood Releases';

const CONFIG: { title: string; description: string; keywords: string[] } = {
  title: 'Telugu Movies — Watch Telugu Films Online Free | MovieVerse Pro',
  description: 'Watch Telugu movies online free in HD. Stream the latest Tollywood releases, from mass action to family dramas, on MovieVerse Pro.',
  keywords: ['telugu movies', 'new telugu movies', 'watch telugu movies free', 'tollywood movies', 'latest telugu films', 'telugu cinema online'],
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
    breadcrumbLabel: 'Telugu Movies',
  });
}

export default async function TeluguMoviesPage() {
  const items = await fetchCollectionItems(SOURCE, 48);
  if (!items || items.length === 0) {
    notFound();
  }

  const jsonLd = [
    buildCategoryBreadcrumb({
      breadcrumbLabel: 'Telugu Movies',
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
    { label: 'Tollywood Movies', href: '/collections/tollywood-movies' },
    { label: 'New Tamil Movies', href: '/collections/movies-tamil-new' },
    { label: 'New Movies', href: '/collections/new-movies' },
  ];

  return (
    <CategoryPageShell
      jsonLd={jsonLd}
      heading={HEADING}
      description={CONFIG.description}
      canonicalPath={CANONICAL_PATH}
      breadcrumbLabel="Telugu Movies"
      categoryHome="languages"
      items={items}
      relatedLinks={relatedLinks}
      relatedTitle="Explore more Telugu cinema collections"
    />
  );
}
