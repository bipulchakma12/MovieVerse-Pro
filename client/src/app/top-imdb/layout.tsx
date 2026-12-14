import type { Metadata } from "next";

const title = "Top IMDb Movies 2026: Highest Rated Films | MovieVerse Pro";
const description =
  "See the highest rated movies ever, ranked by IMDb-style ratings with 1,000+ votes. Browse the Top IMDb list and click any film to watch online in HD today.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/top-imdb" },
  openGraph: { title, description, url: "/top-imdb", type: "website", siteName: "MovieVerse Pro", images: [{ url: "https://www.movieversepro.xyz/og-default.svg", width: 1200, height: 630, alt: "MovieVerse Pro - Movie Ratings, Cast & Where to Watch" }] },
  twitter: { card: "summary_large_image", title, description },
};

export default function TopImdbLayout({ children }: { children: React.ReactNode }) {
  return children;
}
