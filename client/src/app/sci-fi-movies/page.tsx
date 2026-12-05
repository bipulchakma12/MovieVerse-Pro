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

const SLUG = 'sci-fi-movies';
const CANONICAL_PATH = `/${SLUG}`;
const HEADING = 'Sci-Fi Movies — Science Fiction Films to Stream';

const CONFIG: { title: string; description: string; keywords: string[] } = {
  title: 'Sci-Fi Movies — Watch Science Fiction Films Online Free | MovieVerse Pro',
  description: 'Watch sci-fi movies online free in HD. Stream science fiction, space adventures, cyberpunk and futuristic films on MovieVerse Pro.',
  keywords: ['sci-fi movies', 'science fiction movies', 'watch sci-fi movies free', 'space movies', 'cyberpunk films', 'futuristic movies'],
};

const SOURCE: CollectionSource = {
  kind: 'discover',
  media: 'movie',
  params: { with_genres: '878', sort_by: 'popularity.desc', 'vote_count.gte': '100' },
};

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return buildCategoryMetadata({
    title: CONFIG.title,
    description: CONFIG.description,
    keywords: CONFIG.keywords,
    canonicalPath: CANONICAL_PATH,
    heading: HEADING,
    breadcrumbLabel: 'Sci-Fi Movies',
  });
}

export default async function SciFiMoviesPage() {
  const items = await fetchCollectionItems(SOURCE, 48);
  if (!items || items.length === 0) {
    notFound();
  }

  const jsonLd = [
    buildCategoryBreadcrumb({
      breadcrumbLabel: 'Sci-Fi Movies',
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
    { label: 'Action Movies', href: '/collections/action-movies' },
    { label: 'New Movies', href: '/collections/new-movies' },
    { label: 'Movies 2025', href: '/collections/movies-2025' },
    { label: 'Movies to Watch', href: '/collections/movies-for-watch' },
  ];

  return (
    <CategoryPageShell
      jsonLd={jsonLd}
      heading={HEADING}
      description={CONFIG.description}
      canonicalPath={CANONICAL_PATH}
      breadcrumbLabel="Sci-Fi Movies"
      categoryHome="genres"
      items={items}
      relatedLinks={relatedLinks}
      relatedTitle="Explore more sci-fi collections"
    />
  );
}
