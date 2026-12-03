import type { Metadata } from 'next';

/**
 * Metadata for private/duplicate routes (auth, account, watch player, test
 * pages). These pages should never compete with the public catalog in search
 * results, so they are excluded from indexing while still allowing crawlers to
 * follow links out of them.
 */
export const noIndexMetadata: Metadata = {
  robots: {
    index: false,
    follow: true,
    googleBot: {
      index: false,
      follow: true,
    },
  },
};

/** Reusable layout metadata for a no-index route. */
export function noIndexLayoutMetadata(): Metadata {
  return noIndexMetadata;
}
