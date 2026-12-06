import React from 'react';
import { PixelIconBase, type PixelIconProps } from './PixelIcon';

/**
 * Set próprio de ícones pixel-art Aether DS (Seção 4.3):
 * grade 24×24, traço de 2px alinhado à grade, sem subpixel, currentColor.
 * 5 editorias + mídia + navegação + editorial + preferências.
 */

export function IconGamepad(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M4 7h16v2h2v8h-2v2h-4v-2h-2v-2h-4v2H8v2H4v-2H2V9h2V7zm0 2v8h4v-2h2v-2h4v2h2v2h4V9H4zm3 2h2v2h2v2H9v2H7v-2H5v-2h2v-2zm9 0h2v2h-2v-2zm-2 2h2v2h-2v-2z" />
    </PixelIconBase>
  );
}

export function IconClapperboard(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M3 5h18v14H3V5zm2 2v2h3V7H5zm5 0v2h3V7h-3zm5 0v2h4V7h-4zM5 11v6h14v-6H5z" />
    </PixelIconBase>
  );
}

export function IconScreen(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M2 4h20v14H2V4zm2 2v10h16V6H4zm4 14h8v2H8v-2z" />
    </PixelIconBase>
  );
}

export function IconChip(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M8 2h2v3H8V2zm6 0h2v3h-2V2zM8 19h2v3H8v-3zm6 0h2v3h-2v-3zM2 8h3v2H2V8zm0 6h3v2H2v-2zm17-6h3v2h-3V8zm0 6h3v2h-3v-2zM6 6h12v12H6V6zm2 2v8h8V8H8zm2 2h4v4h-4v-4z" />
    </PixelIconBase>
  );
}

export function IconStar(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M11 2h2v4h2v2h6v2h-2v2h-2v2h2v6h-2v-2h-4v-2h-2v2H7v2H5v-6h2v-2H5v-2H3V8h6V6h2V2zm0 6H9v2H7v2h2v4h2v-2h2v2h2v-4h2v-2h-2V8h-4z" />
    </PixelIconBase>
  );
}

export function IconPlay(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M6 4h2v2h4v2h4v2h2v4h-2v2h-4v2H8v2H6V4zm2 4v8h4v-2h4v-4h-4V8H8z" />
    </PixelIconBase>
  );
}

export function IconPause(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
    </PixelIconBase>
  );
}

export function IconVolume(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M3 9h4v-2h2V5h3v14H9v-2H7v-2H3V9zm2 2v2h4v2h1V9H9v2H5zm10-3h2v8h-2V8zm4-2h2v12h-2V6z" />
    </PixelIconBase>
  );
}

export function IconVolumeMute(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M3 9h4V7h2V5h3v14H9v-2H7v-2H3V9zm2 2v2h4v2h1V9H9v2H5zm10-2h2v2h2V9h2v2h-2v2h2v2h-2v-2h-2v2h-2v-2h2v-2h-2V9z" />
    </PixelIconBase>
  );
}

export function IconSearch(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M6 3h8v2h2v2h2v8h-2v2h-2v-2h2V7h-2V5H6v2H4v8h2v2h8v2H6v-2H4v-2H2V7h2V5h2V3zm10 14h2v2h2v2h-2v-2h-2v-2z" />
    </PixelIconBase>
  );
}

export function IconMenu(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M3 5h18v2H3V5zm0 6h18v2H3v-2zm0 6h18v2H3v-2z" />
    </PixelIconBase>
  );
}

export function IconClose(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M5 5h2v2h2v2h2v2h2V9h2V7h2V5h2v2h-2v2h-2v2h-2v2h2v2h2v2h2v2h-2v-2h-2v-2h-2v-2h-2v2H9v2H7v2H5v-2h2v-2h2v-2h2v-2H9V9H7V7H5V5z" />
    </PixelIconBase>
  );
}

export function IconSun(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M11 2h2v3h-2V2zm0 17h2v3h-2v-3zM2 11h3v2H2v-2zm17 0h3v2h-3v-2zM5 5h2v2H5V5zm12 0h2v2h-2V5zM5 17h2v2H5v-2zm12 0h2v2h-2v-2zM8 8h8v8H8V8zm2 2v4h4v-4h-4z" />
    </PixelIconBase>
  );
}

export function IconMoon(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M10 3h4v2h-2v2h-2v8h2v2h2v2h4v2h-8v-2H7v-2H5V7h2V5h3V3z" />
    </PixelIconBase>
  );
}

export function IconShare(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M15 3h6v6h-6V7h-4v2H9v6h2v2h4v-2h6v6h-6v-2h-4v-2H7v-2H3V9h4V7h4V5h4V3zm2 2v2h2V5h-2zM5 11v2h2v-2H5zm12 6v2h2v-2h-2z" />
    </PixelIconBase>
  );
}

export function IconRss(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M4 4h6v2H4V4zm6 2h4v2h-4V6zm4 2h2v2h-2V8zm2 2h2v4h-2v-4zm2 4h2v6h-2v-6zM4 10h4v2H4v-2zm4 2h4v2H8v-2zm4 2h2v6h-2v-6zM4 16h4v4H4v-4z" />
    </PixelIconBase>
  );
}

export function IconNewsletter(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M2 5h20v14H2V5zm2 2v2h2v2h2v2h8v-2h2V9h2V7H4zm0 4v6h16v-6h-2v2h-2v2H8v-2H6v-2H4z" />
    </PixelIconBase>
  );
}

export function IconSource(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M4 3h12v2h2v2h2v14H4V3zm2 2v14h12V9h-4V5H6zm2 6h8v2H8v-2zm0 4h6v2H8v-2z" />
    </PixelIconBase>
  );
}

export function IconCorrection(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M11 3h2v2h2v4h2v4h2v4h2v4H3v-4h2v-4h2V9h2V5h2V3zm0 6v6h2V9h-2zm0 8v2h2v-2h-2z" />
    </PixelIconBase>
  );
}

export function IconVideo(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M2 6h14v4h2V8h2V6h2v12h-2v-2h-2v-2h-2v4H2V6zm2 2v8h10V8H4z" />
    </PixelIconBase>
  );
}

export function IconGif(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M2 6h20v12H2V6zm2 2v8h16V8H4zm2 2h4v2H8v2h2v-1h-1v-1h2v3H6v-5zm6 0h2v5h-2v-5zm4 0h4v2h-2v1h2v1h-2v1h-2v-5z" />
    </PixelIconBase>
  );
}

export function IconGallery(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M3 4h18v16H3V4zm2 2v12h14V6H5zm3 2h2v2H8V8zm8 2h2v6H6v-2h2v-2h2v2h2v-2h2v-2h2z" />
    </PixelIconBase>
  );
}

export function IconArrowRight(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M4 11h12V9h-2V7h2v2h2v2h2v2h-2v2h-2v2h-2v-2h2v-2H4v-2z" />
    </PixelIconBase>
  );
}

export function IconChevronDown(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M5 8h2v2h2v2h2v2h2v-2h2v-2h2V8h2v2h-2v2h-2v2h-2v2h-2v-2H9v-2H7v-2H5V8z" />
    </PixelIconBase>
  );
}

export function IconGlobe(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M7 3h10v2h2v2h2v10h-2v2h-2v2H7v-2H5v-2H3V7h2V5h2V3zm2 2v2h6V5H9zM5 9v2h14V9H5zm0 4v2h14v-2H5zm4 4v2h6v-2H9zm2-10v10h2V7h-2z" />
    </PixelIconBase>
  );
}

export function IconSliders(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M3 6h6V4h4v2h8v2h-8v2H9V8H3V6zm0 5h12V9h4v2h2v2h-2v2h-4v-2H3v-2zm0 5h4v-2h4v2h10v2H11v2H7v-2H3v-2z" />
    </PixelIconBase>
  );
}

export function IconBookmark(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M5 3h14v18h-2v-2h-2v-2h-2v-2h-2v2H9v2H7v2H5V3zm2 2v12h2v-2h2v-2h2v2h2v2h2V5H7z" />
    </PixelIconBase>
  );
}

export function IconBookmarkFilled(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M5 3h14v18h-2v-2h-2v-2h-2v-2h-2v2H9v2H7v2H5V3z" />
    </PixelIconBase>
  );
}

export function IconCheck(props: PixelIconProps) {
  return (
    <PixelIconBase {...props}>
      <path d="M18 6h2v2h-2v2h-2v2h-2v2h-2v2h-2v2H8v-2H6v-2H4v-2h2v2h2v2h2v-2h2v-2h2v-2h2V8h2V6z" />
    </PixelIconBase>
  );
}

export function SectionIcon({
  slug,
  ...props
}: PixelIconProps & { slug: string }) {
  switch (slug) {
    case 'games':
      return <IconGamepad {...props} />;
    case 'cinema':
      return <IconClapperboard {...props} />;
    case 'series':
      return <IconScreen {...props} />;
    case 'tecnologia':
      return <IconChip {...props} />;
    case 'reviews':
      return <IconStar {...props} />;
    default:
      return <IconSource {...props} />;
  }
}
