'use client';

import Image from 'next/image';
import React, { useState } from 'react';
import EditorialCoverArt from './EditorialCoverArt';

interface Props {
  src: string;
  alt: string;
  title: string;
  category: string;
  priority?: boolean;
  sizes?: string;
  enableHoverZoom?: boolean;
}

/**
 * Capa editorial com placeholder LQIP em dither pixelado de 2 cores (Seção 4.5 / 8)
 * visível sob a imagem enquanto ela carrega (seguro sem JS e sem corrida de cache)
 * e fallback editorial automático em caso de erro.
 */
export default function PostCover({
  src,
  alt,
  title,
  category,
  priority,
  sizes,
  enableHoverZoom = true,
}: Props) {
  const [failed, setFailed] = useState(false);

  if (failed) return <EditorialCoverArt title={title} category={category} />;

  return (
    <div className="dither-lqip relative h-full w-full overflow-hidden">
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes ?? '(max-width: 900px) 100vw, 50vw'}
        className={`object-cover ${enableHoverZoom ? 'media-zoom' : ''}`}
        onError={() => setFailed(true)}
      />
    </div>
  );
}
