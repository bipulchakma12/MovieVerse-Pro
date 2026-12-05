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

const SLUG = 'zombie-movies';
const CANONICAL_PATH = `/${SLUG}`;
const HEADING = 'Zombie Movies — The Undead on Screen';

const CONFIG: { title: string; description: string; keywords: string[] } = {
  title: 'Zombie Movies — Watch Zombie Films Online Free | MovieVerse Pro',
  description: 'Watch zombie movies online free in HD. Stream outbreak thrillers, survival horror and undead comedies on MovieVerse Pro.',
  keywords: ['zombie movies', 'zombie films', 'watch zombie movies free', 'best zombie movies', 'undead movies', 'outbreak movies'],
};

const SOURCE: CollectionSource = {
  kind: 'discover',
  media: 'movie',
  params: { with_keywords: '12377', sort_by: 'popularity.desc', 'vote_count.gte': '20' },
};

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return buildCategoryMetadata({
    title: CONFIG.title,
    description: CONFIG.description,
    keywords: CONFIG.keywords,
    canonicalPath: CANONICAL_PATH,
    heading: HEADING,
    breadcrumbLabel: 'Zombie Movies',
  });
}

export default async function ZombieMoviesPage() {
  const items = await fetchCollectionItems(SOURCE, 48);
  if (!items || items.length === 0) {
    notFound();
  }

  const jsonLd = [
    buildCategoryBreadcrumb({
      breadcrumbLabel: 'Zombie Movies',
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
    { label: 'Scary Movies', href: '/collections/scary-movies' },
    { label: 'Action Movies', href: '/collections/action-movies' },
    { label: 'TV Shows', href: '/collections/tv-shows' },
  ];

  return (
    <CategoryPageShell
      jsonLd={jsonLd}
      heading={HEADING}
      description={CONFIG.description}
      canonicalPath={CANONICAL_PATH}
      breadcrumbLabel="Zombie Movies"
      categoryHome="genres"
      items={items}
      relatedLinks={relatedLinks}
      relatedTitle="Explore more zombie collections"
    />
  );
}
