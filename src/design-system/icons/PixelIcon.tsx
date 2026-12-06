import React from 'react';

export interface PixelIconProps extends React.SVGProps<SVGSVGElement> {
  size?: 16 | 20 | 24 | 32;
  label?: string;
}

/**
 * Wrapper base da iconografia Aether DS (Seção 4.3):
 * grade 24×24, traço de 2px alinhado à grade, sem subpixel, currentColor.
 */
export function PixelIconBase({
  size = 24,
  label,
  className = '',
  children,
  ...rest
}: PixelIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      shapeRendering="crispEdges"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`inline-block shrink-0 ${className}`}
      {...rest}
    >
      {children}
    </svg>
  );
}
