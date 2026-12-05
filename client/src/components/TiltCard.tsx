'use client';

import React, { useRef } from 'react';

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  /** Maximum rotation in degrees. */
  intensity?: number;
  /** Show the moving light reflection. */
  glare?: boolean;
}

/**
 * Lightweight 3D tilt wrapper. It uses pointer position to rotate the card
 * slightly and move a soft reflection across the surface. No external
 * animation library is needed, so it stays fast on low-end devices.
 */
export function TiltCard({
  children,
  className = '',
  intensity = 9,
  glare = true,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;

    const element = ref.current;
    if (!element) return;

    const rect = element.getBoundingClientRect();
    const x = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
    const y = Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1);

    element.style.setProperty('--rx', `${(0.5 - y) * intensity * 2}deg`);
    element.style.setProperty('--ry', `${(x - 0.5) * intensity * 2}deg`);
    element.style.setProperty('--mx', `${x * 100}%`);
    element.style.setProperty('--my', `${y * 100}%`);
  };

  const resetTilt = () => {
    const element = ref.current;
    if (!element) return;
    element.style.setProperty('--rx', '0deg');
    element.style.setProperty('--ry', '0deg');
    element.style.setProperty('--mx', '50%');
    element.style.setProperty('--my', '50%');
  };

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      className={`tilt-card ${className}`}
    >
      <div className="tilt-card-inner">
        {children}
        {glare && <span className="tilt-glare" aria-hidden="true" />}
      </div>
    </div>
  );
}
