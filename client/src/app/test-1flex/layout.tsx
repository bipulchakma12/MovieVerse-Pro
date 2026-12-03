import type { Metadata } from 'next';
import { noIndexMetadata } from '@/utils/seo';

export const metadata: Metadata = noIndexMetadata;

export default function Test1FlexLayout({ children }: { children: React.ReactNode }) {
  return children;
}
