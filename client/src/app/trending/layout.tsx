import type { Metadata } from "next";

const trendingTitle = "Trending Movies 2026 — Watch Popular HD Movies Online | MovieVerse Pro";
const trendingDescription =
  "Stream and discover the top trending movies of 2026 in HD on MovieVerse Pro. Updated daily with viral box-office hits, popular releases, and top-rated films.";
const trendingUrl = "https://www.movieversepro.xyz/trending";

export const metadata: Metadata = {
  title: trendingTitle,
  description: trendingDescription,
  keywords: [
    "trending movies 2026",
    "watch trending movies online",
    "popular HD movies",
    "top movies this week",
    "viral movies 2026",
    "latest hit films",
  ],
  alternates: { canonical: trendingUrl },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  openGraph: {
    type: "website",
    url: trendingUrl,
    siteName: "MovieVerse Pro",
    title: trendingTitle,
    description: trendingDescription,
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
