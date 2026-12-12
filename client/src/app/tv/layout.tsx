import type { Metadata } from "next";

const tvTitle = "TV Shows 2026 — Watch Popular Series Online HD | MovieVerse Pro";
const tvDescription =
  "Stream and discover popular TV shows and trending web series of 2026 in HD on MovieVerse Pro. Updated daily with top-rated episodes, dramas, and viral series.";
const tvUrl = "https://www.movieversepro.xyz/tv";

export const metadata: Metadata = {
  title: tvTitle,
  description: tvDescription,
  keywords: [
    "watch TV shows online",
    "popular TV series 2026",
    "trending TV shows",
    "HD web series online",
    "best TV series 2026",
    "stream TV episodes free",
  ],
  alternates: { canonical: tvUrl },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  openGraph: {
    type: "website",
    url: tvUrl,
    siteName: "MovieVerse Pro",
    title: tvTitle,
    description: tvDescription,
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
