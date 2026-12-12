// MovieVerse Pro — Main Layout (v2.1)
import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { AuthProvider } from "@/context/AuthContext";
import { SecurityProvider } from "@/components/SecurityProvider";
import { Chrome } from "@/components/Chrome";
import EzoicPageView from "@/components/EzoicPageView";
import JsonLd from "@/components/JsonLd";

const SITE_URL = "https://www.movieversepro.xyz";

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "MovieVerse Pro",
  url: `${SITE_URL}/`,
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "MovieVerse Pro",
  url: `${SITE_URL}/`,
  logo: {
    "@type": "ImageObject",
    url: `${SITE_URL}/icon-512.png`,
    width: 512,
    height: 512,
  },
  image: `${SITE_URL}/icon-512.png`,
  sameAs: [],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Watch Movies Online | Latest & Trending Movies 2026 - MovieVersePro",
  description: "Discover the latest movies, trending films, popular TV shows and top-rated movies on MovieVersePro. Explore movie details, ratings, cast, genres and upcoming movie releases in one place.",
  keywords: [
    "watch movies online",
    "latest movies 2026",
    "trending movies 2026",
    "new movies 2026",
    "popular movies online",
    "best movies 2026",
    "top rated movies",
    "IMDb top rated movies",
    "latest Hollywood movies",
    "trending Hollywood movies",
    "new movie releases",
    "upcoming movies 2027",
    "popular TV shows",
    "trending TV series",
    "latest TV shows",
    "action movies",
    "horror movies",
    "thriller movies",
    "sci-fi movies",
    "adventure movies",
    "comedy movies",
    "drama movies",
    "romance movies",
    "fantasy movies",
    "animated movies",
    "Netflix movies",
    "movie ratings",
    "movie reviews",
    "movie cast",
    "movie trailers",
    "movie release dates",
    "The Odyssey 2026",
    "Spider-Man Brand New Day",
    "Avengers Doomsday",
    "Dune Part Three",
    "Avatar Fire and Ash",
    "Toy Story 5",
    "The Devil Wears Prada 2",
    "Michael 2026",
    "Shrek 5",
    "The Super Mario Galaxy Movie",
    "Backrooms 2026",
    "Obsession 2026",
    "The Hunger Games Sunrise on the Reaping",
    "Godzilla Minus Zero",
    "MovieVersePro",
  ],
  authors: [{ name: "MovieVerse Pro Team" }],
  creator: "MovieVerse Pro",
  publisher: "MovieVerse Pro",
  category: "Entertainment",
  classification: "Movies, TV Shows, Online Streaming",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  openGraph: {
    title: "Watch Movies Online | Latest & Trending Movies 2026 - MovieVersePro",
    description: "Discover the latest movies, trending films, popular TV shows and top-rated movies on MovieVersePro. Explore movie details, ratings, cast, genres and upcoming movie releases in one place.",
    url: "https://www.movieversepro.xyz",
    siteName: "MovieVerse Pro",
    type: "website",
    images: [
      {
        url: "https://www.movieversepro.xyz/icon-512.png",
        width: 512,
        height: 512,
        alt: "MovieVerse Pro logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Watch Movies Online | Latest & Trending Movies 2026 - MovieVersePro",
    description: "Discover the latest movies, trending films, popular TV shows and top-rated movies on MovieVersePro. Explore movie details, ratings, cast, genres and upcoming movie releases in one place.",
  },
  icons: {
    // Google Search only shows favicons that are square raster images >= 48x48
    // (SVG and 32x32 icons are ignored), so the PNG/ICO set is listed first.
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-48.png', type: 'image/png', sizes: '48x48' },
      { url: '/icon-96.png', type: 'image/png', sizes: '96x96' },
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
      { url: '/icon-512.png', type: 'image/png', sizes: '512x512' },
      { url: '/icon.svg', type: 'image/svg+xml', sizes: '512x512' },
    ],
    shortcut: ['/favicon.ico'],
    apple: [{ url: '/apple-touch-icon.png', type: 'image/png', sizes: '180x180' }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        {/* Google Tag Manager */}
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-T2MPR28W"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());`,
          }}
        />

        {/* Ezoic — Step 2: Site Integration (header scripts; privacy first) */}
        <script data-cfasync="false" src="https://cmp.gatekeeperconsent.com/min.js"></script>
        <script data-cfasync="false" src="https://the.gatekeeperconsent.com/cmp.min.js"></script>
        <script async src="//www.ezojs.com/ezoic/sa.min.js"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `window.ezstandalone = window.ezstandalone || {}; ezstandalone.cmd = ezstandalone.cmd || [];`,
          }}
        />
        <script src="//ezoicanalytics.com/analytics.js"></script>

        {/* Resource Preconnection for High-Speed Image & API Delivery */}
        <link rel="preconnect" href="https://image.tmdb.org" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://image.tmdb.org" />
        <link rel="preconnect" href="https://api.themoviedb.org" />
        <link rel="dns-prefetch" href="https://api.themoviedb.org" />
        
        {/* Theme and Web App Config */}
        <meta name="theme-color" content="#06060e" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />

        {/* Google Search Console Verification — Hardcoded for 100% detection */}
        <meta name="google-site-verification" content="MH1Osikqntad8Po7T5cLX2qqGlwwi7gT3i02s8YRGHc" />
        {/* Pinterest Domain Verification */}
        <meta name="p:domain_verify" content="391d21944986db56f9379fdb24aba730" />
        {/* Favicons are declared through metadata.icons above (PNG 48–512 + favicon.ico) */}

        {/* Structured Data (JSON-LD) — site name + logo for Google search results */}
        <JsonLd data={websiteJsonLd} />
        <JsonLd data={organizationJsonLd} />
      </head>
      <body>
        <ThemeProvider>
          <AuthProvider>
            <SecurityProvider>
              <Chrome>{children}</Chrome>
              <EzoicPageView />
            </SecurityProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
