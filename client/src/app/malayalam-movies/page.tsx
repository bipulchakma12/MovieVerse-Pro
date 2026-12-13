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

const SLUG = 'malayalam-movies';
const CANONICAL_PATH = `/${SLUG}`;
const HEADING = 'Malayalam Movies — Kerala Cinema';

const CONFIG: { title: string; description: string; keywords: string[] } = {
  title: 'Malayalam Movies — Watch Malayalam Films Online Free | MovieVerse Pro',
  description: 'Watch Malayalam movies online free in HD. Stream the latest Malayalam cinema, drama and thriller releases from Kerala on MovieVerse Pro.',
  keywords: ['malayalam movies', 'malayalam cinema', 'watch malayalam movies free', 'kerala movies', 'mollywood films', 'malayalam language movies'],
};

const SOURCE: CollectionSource = {
  kind: 'discover',
  media: 'movie',
  params: { with_original_language: 'ml', sort_by: 'popularity.desc', 'vote_count.gte': '10' },
};

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return buildCategoryMetadata({
    title: CONFIG.title,
    description: CONFIG.description,
    keywords: CONFIG.keywords,
    canonicalPath: CANONICAL_PATH,
    heading: HEADING,
    breadcrumbLabel: 'Malayalam Movies',
  });
}

export default async function MalayalamMoviesPage() {
  const items = await fetchCollectionItems(SOURCE, 48);
  if (!items || items.length === 0) {
    notFound();
  }

  const jsonLd = [
    buildCategoryBreadcrumb({
      breadcrumbLabel: 'Malayalam Movies',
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
    { label: 'Tamil Movies', href: '/collections/movies-tamil-new' },
    { label: 'Telugu Movies', href: '/collections/new-telugu-movies' },
    { label: 'Indian Cinema', href: '/collections' },
    { label: 'Drama Movies', href: '/collections/action-movies' },
  ];

  return (
    <CategoryPageShell
      jsonLd={jsonLd}
      heading={HEADING}
      description={CONFIG.description}
      canonicalPath={CANONICAL_PATH}
      breadcrumbLabel="Malayalam Movies"
      categoryHome="languages"
      items={items}
      relatedLinks={relatedLinks}
      relatedTitle="Explore more Malayalam cinema collections"
    />
  );
}
