import type { Metadata } from "next";

const listicleTitle = "Top Movies to Watch in 2026: 10 Must-See Films";
const listicleDescription =
  "These are the top movies to watch in 2026, from Spider-Man: Brand New Day to The Odyssey. See new movies 2026, cast, release dates and where to stream.";
const listicleUrl = "https://www.movieversepro.xyz/top-movies-to-watch-2026";

export const metadata: Metadata = {
  title: listicleTitle,
  description: listicleDescription,
  alternates: { canonical: listicleUrl },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  openGraph: {
    type: "article",
    url: listicleUrl,
    siteName: "MovieVerse Pro",
    title: listicleTitle,
    description: listicleDescription,
    images: [
      {
        url: "https://www.movieversepro.xyz/og-default.svg",
        width: 1200,
        height: 630,
        alt: "Top Movies to Watch in 2026 - MovieVerse Pro",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: listicleTitle,
    description: listicleDescription,
  },
};

export default function TopMoviesToWatch2026Layout({ children }: { children: React.ReactNode }) {
  return children;
}
