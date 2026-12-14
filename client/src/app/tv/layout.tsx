import type { Metadata } from "next";

const tvTitle = "TV Shows 2026 — Watch Popular Series Online HD | MovieVerse Pro";
const tvDescription =
  "Stream and discover popular TV shows and trending web series of 2026 in HD on MovieVerse Pro. Updated daily with top-rated episodes, dramas, and viral series.";
const tvUrl = "https://www.movieversepro.xyz/tv";

export const metadata: Metadata = {
  title: tvTitle,
  description: tvDescription,
  alternates: { canonical: tvUrl },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  openGraph: {
    type: "website",
    url: tvUrl,
    siteName: "MovieVerse Pro",
    title: tvTitle,
    description: tvDescription,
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
    title: tvTitle,
    description: tvDescription,
  },
};

export default function TvLayout({ children }: { children: React.ReactNode }) {
  return children;
}
