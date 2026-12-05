'use client';

/**
 * Ambient aurora background used across the whole site.
 * Purely decorative, fixed behind the page content.
 */
export function AmbientBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Soft aurora blobs */}
      <div className="absolute -left-40 -top-48 h-[42rem] w-[42rem] rounded-full bg-brand-500/20 blur-[130px] animate-aurora-one dark:bg-brand-500/25" />
      <div className="absolute -right-48 top-[-10rem] h-[38rem] w-[38rem] rounded-full bg-cyan-400/15 blur-[130px] animate-aurora-two dark:bg-cyan-400/20" />
      <div className="absolute bottom-[-18rem] left-1/3 h-[36rem] w-[36rem] rounded-full bg-pink-400/10 blur-[140px] animate-aurora-three dark:bg-pink-500/15" />

      {/* Subtle perspective grid */}
      <div className="absolute inset-0 bg-grid opacity-[0.35] dark:opacity-[0.22]" />

      {/* Vignette so the edges stay calm */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(248,250,252,0.65)_100%)] dark:bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(6,6,14,0.85)_100%)]" />
    </div>
  );
}
