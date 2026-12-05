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

const SLUG = 'comedy-movies';
const CANONICAL_PATH = `/${SLUG}`;
const HEADING = 'Comedy Movies — Laugh-Out-Loud Films';

const CONFIG: { title: string; description: string; keywords: string[] } = {
  title: 'Comedy Movies — Watch Funny Films Online Free | MovieVerse Pro',
  description: 'Watch comedy movies online free in HD. Stream stand-up-style romps, buddy comedies, sitcoms and feel-good films on MovieVerse Pro.',
  keywords: ['comedy movies', 'funny movies', 'best comedy films', 'watch comedy movies free', 'comedy streaming', 'romantic comedies'],
};

const SOURCE: CollectionSource = {
  kind: 'discover',
  media: 'movie',
  params: { with_genres: '35', sort_by: 'popularity.desc', 'vote_count.gte': '100' },
};

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return buildCategoryMetadata({
    title: CONFIG.title,
    description: CONFIG.description,
    keywords: CONFIG.keywords,
    canonicalPath: CANONICAL_PATH,
    heading: HEADING,
    breadcrumbLabel: 'Comedy Movies',
  });
}

export default async function ComedyMoviesPage() {
  const items = await fetchCollectionItems(SOURCE, 48);
  if (!items || items.length === 0) {
    notFound();
  }

  const jsonLd = [
    buildCategoryBreadcrumb({
      breadcrumbLabel: 'Comedy Movies',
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
    { label: 'Funny Movies', href: '/collections/funny-movies' },
    { label: 'Romance Movies', href: '/collections/romance-movies' },
    { label: 'Animated Movies', href: '/collections/animated-movies' },
    { label: 'Movies to Watch', href: '/collections/movies-for-watch' },
  ];

  return (
    <CategoryPageShell
      jsonLd={jsonLd}
      heading={HEADING}
      description={CONFIG.description}
      canonicalPath={CANONICAL_PATH}
      breadcrumbLabel="Comedy Movies"
      categoryHome="genres"
      items={items}
      relatedLinks={relatedLinks}
      relatedTitle="Explore more comedy collections"
    />
  );
}
