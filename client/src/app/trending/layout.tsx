import type { Metadata } from "next";

const trendingTitle = "Most Popular Movies 2026: Trending Now | MovieVerse Pro";
const trendingDescription =
  "Looking for what to watch? Browse the most popular movies right now, ranked by real ratings and buzz. See top movies 2026 and click any poster to explore.";
const trendingUrl = "https://www.movieversepro.xyz/trending";

export const metadata: Metadata = {
  title: trendingTitle,
  description: trendingDescription,
  alternates: { canonical: trendingUrl },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  openGraph: {
    type: "website",
    url: trendingUrl,
    siteName: "MovieVerse Pro",
    title: trendingTitle,
    description: trendingDescription,
    images: [
      {
        url: "https://www.movieversepro.xyz/og-default.svg",
        width: 1200,
        height: 630,
        alt: "MovieVerse Pro - Movie Ratings, Cast & Where to Watch",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: trendingTitle,
    description: trendingDescription,
  },
};

export default function TrendingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
