import type { Metadata } from 'next';
import { noIndexMetadata } from '@/utils/seo';

export const metadata: Metadata = noIndexMetadata;

export default function FavoritesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
