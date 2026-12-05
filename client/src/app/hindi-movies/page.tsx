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

const SLUG = 'hindi-movies';
const CANONICAL_PATH = `/${SLUG}`;
const HEADING = 'Hindi Movies — Bollywood Releases';

const CONFIG: { title: string; description: string; keywords: string[] } = {
  title: 'Hindi Movies — Watch Hindi Films Online Free | MovieVerse Pro',
  description: 'Watch Hindi movies online free in HD. Stream the latest Bollywood releases, romantic dramas and action entertainers on MovieVerse Pro.',
  keywords: ['hindi movies', 'new hindi movies', 'watch hindi movies free', 'bollywood movies', 'latest bollywood films', 'hindi cinema online'],
};

const SOURCE: CollectionSource = {
  kind: 'discover',
  media: 'movie',
  params: { with_original_language: 'hi', sort_by: 'popularity.desc', 'vote_count.gte': '20' },
};

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return buildCategoryMetadata({
    title: CONFIG.title,
    description: CONFIG.description,
    keywords: CONFIG.keywords,
    canonicalPath: CANONICAL_PATH,
    heading: HEADING,
    breadcrumbLabel: 'Hindi Movies',
  });
}

export default async function HindiMoviesPage() {
  const items = await fetchCollectionItems(SOURCE, 48);
  if (!items || items.length === 0) {
    notFound();
  }

  const jsonLd = [
    buildCategoryBreadcrumb({
      breadcrumbLabel: 'Hindi Movies',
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
    { label: 'Bollywood Movies', href: '/collections/movies-hindi-new' },
    { label: 'New Tamil Movies', href: '/collections/movies-tamil-new' },
    { label: 'New Telugu Movies', href: '/collections/new-telugu-movies' },
    { label: 'Romance Movies', href: '/collections/romance-movies' },
  ];

  return (
    <CategoryPageShell
      jsonLd={jsonLd}
      heading={HEADING}
      description={CONFIG.description}
      canonicalPath={CANONICAL_PATH}
      breadcrumbLabel="Hindi Movies"
      categoryHome="languages"
      items={items}
      relatedLinks={relatedLinks}
      relatedTitle="Explore more Hindi cinema collections"
    />
  );
}
