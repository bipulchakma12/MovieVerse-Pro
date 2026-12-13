/**
 * Shared SEO utilities for category landing pages (year, genre, language).
 *
 * Keeps metadata, canonical URLs, Open Graph, Twitter cards and breadcrumb
 * structured data consistent across all category pages while letting each
 * page supply its own unique title, description and keywords.
 */

import type { Metadata } from 'next';

import { SITE_URL } from '@/utils/sitemap';

export interface CategoryPageConfig {
  /** Full page title (<title> tag and Open Graph title). */
  title: string;
  /** Meta description (~150-160 characters). */
  description: string;
  /** Meta keywords. */
  keywords?: string[];
  /** Canonical path (e.g. '/horror-movies'). */
  canonicalPath: string;
  /** H1 heading shown on the page. */
  heading: string;
  /** Breadcrumb label for this page (shown after Home > Movies/TV). */
  breadcrumbLabel: string;
  /** Open Graph type. Next.js Metadata API only supports 'website' here. */
  ogType?: 'website';
  /** Noindex this page (true for thin/duplicate routes). */
  noindex?: boolean;
}

/**
 * Builds standard Metadata for a category landing page.
 */
export function buildCategoryMetadata(config: CategoryPageConfig): Metadata {
  const canonicalUrl = `${SITE_URL}${config.canonicalPath}`;
  const image = `${SITE_URL}/icon-512.png`;

  return {
    title: config.title,
    description: config.description,
    keywords: config.keywords,
    alternates: { canonical: canonicalUrl },
    robots: config.noindex
      ? { index: false, follow: true }
      : { index: true, follow: true },
    openGraph: {
      title: config.title,
      description: config.description,
      url: canonicalUrl,
      siteName: 'MovieVerse Pro',
      type: config.ogType ?? 'website',
      images: [{ url: image, width: 512, height: 512, alt: config.heading }],
    },
    twitter: {
      card: 'summary_large_image',
      title: config.title,
      description: config.description,
      images: [image],
    },
  };
}

/**
 * BreadcrumbList JSON-LD for category pages.
 *
 * Path examples:
 *   /movies/2024        -> Home > Movies > 2024
 *   /horror-movies      -> Home > Genres > Horror Movies
 *   /hollywood-movies   -> Home > Languages > Hollywood Movies
 */
export function buildCategoryBreadcrumb(config: {
  breadcrumbLabel: string;
  canonicalPath: string;
  categoryHome: 'movies' | 'genres' | 'languages' | 'tv';
}) {
  const categoryPaths: Record<string, string> = {
    movies: `${SITE_URL}/trending`,
    genres: `${SITE_URL}/collections`,
    languages: `${SITE_URL}/collections`,
    tv: `${SITE_URL}/tv`,
  };

  const categoryLabels: Record<string, string> = {
    movies: 'Movies',
    genres: 'Genres',
    languages: 'Languages',
    tv: 'TV Shows',
  };

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${SITE_URL}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: categoryLabels[config.categoryHome],
        item: categoryPaths[config.categoryHome],
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: config.breadcrumbLabel,
        item: `${SITE_URL}${config.canonicalPath}`,
      },
    ],
  };
}

/**
 * CollectionPage JSON-LD for a category listing page.
 */
export function buildCategoryCollectionJsonLd(config: {
  heading: string;
  description: string;
  canonicalPath: string;
  itemCount: number;
  items: Array<{ title: string; href: string }>;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: config.heading,
    description: config.description,
    url: `${SITE_URL}${config.canonicalPath}`,
    isPartOf: { '@type': 'WebSite', name: 'MovieVerse Pro', url: `${SITE_URL}/` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: config.itemCount,
      itemListElement: config.items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.title,
        url: `${SITE_URL}${item.href}`,
      })),
    },
  };
}

/**
 * TMDB genre ID mappings used by category pages.
 */
export const TMDB_GENRE_IDS: Record<string, number> = {
  action: 28,
  horror: 27,
  comedy: 35,
  romance: 10749,
  animation: 16,
  thriller: 53,
  'sci-fi': 878,
  zombie: 0, // no native TMDB genre; handled via keyword
  adventure: 12,
  crime: 80,
  mystery: 9648,
  fantasy: 14,
  drama: 18,
  war: 10752,
  documentary: 99,
  family: 10751,
  history: 36,
  western: 37,
};

/**
 * TMDB language codes used by language category pages.
 */
export const TMDB_LANGUAGE_CODES: Record<string, string> = {
  hollywood: 'en',
  bollywood: 'hi',
  tollywood: 'te',
  hindi: 'hi',
  tamil: 'ta',
  telugu: 'te',
  malayalam: 'ml',
  korean: 'ko',
  japanese: 'ja',
  chinese: 'zh',
  spanish: 'es',
};