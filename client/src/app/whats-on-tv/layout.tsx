import type { Metadata } from "next";

const pageTitle = "What's on TV & Streaming: New Releases & TV Guide";
const pageDescription =
  "See what's on TV and streaming this week: new releases, popular shows and upcoming premieres on Netflix, Prime Video, Disney+ and Max. Updated daily.";
const pageUrl = "https://www.movieversepro.xyz/whats-on-tv";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: { canonical: pageUrl },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  openGraph: {
    type: "website",
    url: pageUrl,
    siteName: "MovieVerse Pro",
    title: pageTitle,
    description: pageDescription,
    images: [
      {
        url: "https://www.movieversepro.xyz/og-default.svg",
        width: 1200,
        height: 630,
        alt: "What's on TV and streaming - new releases, popular shows and premieres",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
  },
};

export default function WhatsOnTvLayout({ children }: { children: React.ReactNode }) {
  return children;
}
