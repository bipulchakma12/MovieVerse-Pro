'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { AmbientBackground } from '@/components/AmbientBackground';

/**
 * Renders the site chrome (Navbar/Footer) everywhere except the fullscreen
 * watch experience under /watch, which needs the whole viewport for the player.
 */
export function Chrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isWatch = !!pathname && (pathname === '/watch' || pathname.startsWith('/watch/'));

  if (isWatch) {
    return <main className="flex-1">{children}</main>;
  }

  return (
    <div className="relative isolate flex flex-col min-h-screen">
      <AmbientBackground />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
