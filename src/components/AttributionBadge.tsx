import React from 'react';
import type { Article } from '@/lib/domain';
import { SourcesBox } from './editorial/SourcesBox';

/** Wrapper retrocompatível apontando para SourcesBox do Aether DS. */
export default function AttributionBadge({ post }: { post: Article }) {
  return <SourcesBox post={post} />;
}
