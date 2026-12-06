import React from 'react';
import { BrandLogo, type MonogramSize } from '@/design-system/ui/Monogram';

/** Wrapper retrocompatível para o BrandLogo oficial 7×7 do Aether DS (Direção A v1.0). */
export default function Logo({ size = 32 }: { size?: number }) {
  const validSizes: MonogramSize[] = [16, 24, 32, 48, 56];
  const nearest = validSizes.reduce((prev, curr) =>
    Math.abs(curr - size) < Math.abs(prev - size) ? curr : prev,
  );
  return <BrandLogo monogramSize={nearest} />;
}
