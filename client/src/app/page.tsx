import type { Metadata } from 'next';

import HomePageClient from './_components/HomePageClient';

const SITE_URL = 'https://www.movieversepro.xyz';
const HOME_URL = `${SITE_URL}/`;
const HOME_TITLE = 'Most Popular Movies 2026 | Top TV Shows to Stream Now';
const HOME_DESCRIPTION =
  'Browse the most popular movies and top TV shows of 2026, see what to watch tonight and explore new movies 2026 with ratings, cast and streaming options.';

/**
 * Homepage metadata is rendered on the server so the title, description and
 * canonical are present in the initial HTML. The interactive catalog lives in
 * HomePageClient — keeping metadata here avoids the post-hydration DOM patching
 * that social crawlers and non-JS bots never see.
 */
export const metadata: Metadata = {
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  alternates: { canonical: HOME_URL },
  robots: {
    index: true,
    follow: true,
    'max-image-preview': 'large',
    'max-snippet': -1,
    'max-video-preview': -1,
  },
  openGraph: {
    type: 'website',
    url: HOME_URL,
    siteName: 'MovieVerse Pro',
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [
      {
        url: `${SITE_URL}/og-default.svg`,
        width: 1200,
        height: 630,
        alt: 'MovieVerse Pro — most popular movies and TV shows',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [`${SITE_URL}/og-default.svg`],
  },
};

export default function HomePage() {
  return <HomePageClient />;
}
