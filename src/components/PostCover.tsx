'use client';

import Image from 'next/image';
import { useState } from 'react';
import EditorialCoverArt from './EditorialCoverArt';

interface Props {
  src: string;
  alt: string;
  title: string;
  category: string;
  priority?: boolean;
  sizes?: string;
}

/** Capa com fallback automático: erro de carga troca para a arte editorial. */
export default function PostCover({ src, alt, title, category, priority, sizes }: Props) {
  const [failed, setFailed] = useState(false);
  if (failed) return <EditorialCoverArt title={title} category={category} />;
  return (
    <Image
      src={src}
      alt={alt}
      fill
      priority={priority}
      sizes={sizes ?? '(max-width: 768px) 100vw, 50vw'}
      className="object-cover"
      onError={() => setFailed(true)}
    />
  );
}
