import type { Metadata } from 'next';
import { noIndexMetadata } from '@/utils/seo';

export const metadata: Metadata = noIndexMetadata;

export default function HistoryLayout({ children }: { children: React.ReactNode }) {
  return children;
}
