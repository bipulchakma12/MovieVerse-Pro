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

const SLUG = 'korean-movies';
const CANONICAL_PATH = `/${SLUG}`;
const HEADING = 'Korean Movies — Korean Cinema';

const CONFIG: { title: string; description: string; keywords: string[] } = {
  title: 'Korean Movies — Watch Korean Films Online Free | MovieVerse Pro',
  description: 'Watch Korean movies online free in HD. Stream the latest Korean cinema, drama, thriller and action releases on MovieVerse Pro.',
  keywords: ['korean movies', 'korean cinema', 'watch korean movies free', 'korean films', 'korean language movies', 'korean drama movies'],
};

const SOURCE: CollectionSource = {
  kind: 'discover',
  media: 'movie',
  params: { with_original_language: 'ko', sort_by: 'popularity.desc', 'vote_count.gte': '20' },
};

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return buildCategoryMetadata({
    title: CONFIG.title,
    description: CONFIG.description,
    keywords: CONFIG.keywords,
    canonicalPath: CANONICAL_PATH,
    heading: HEADING,
    breadcrumbLabel: 'Korean Movies',
  });
}

export default async function KoreanMoviesPage() {
  const items = await fetchCollectionItems(SOURCE, 48);
  if (!items || items.length === 0) {
    notFound();
  }

  const jsonLd = [
    buildCategoryBreadcrumb({
      breadcrumbLabel: 'Korean Movies',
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
    { label: 'Korean Dramas', href: '/collections/tv-shows' },
    { label: 'TV Shows', href: '/collections/tv-shows' },
    { label: 'Action Movies', href: '/collections/action-movies' },
    { label: 'Thriller Movies', href: '/collections/thriller-movies' },
  ];

  return (
    <CategoryPageShell
      jsonLd={jsonLd}
      heading={HEADING}
      description={CONFIG.description}
      canonicalPath={CANONICAL_PATH}
      breadcrumbLabel="Korean Movies"
      categoryHome="languages"
      items={items}
      relatedLinks={relatedLinks}
      relatedTitle="Explore more Korean cinema collections"
    />
  );
}
