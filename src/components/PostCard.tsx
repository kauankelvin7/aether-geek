import React from 'react';
import type { Article } from '@/lib/domain';
import { StoryCard } from './editorial/StoryCard';

/** Wrapper retrocompatível apontando para StoryCard do Aether DS. */
export default function PostCard({ post }: { post: Article }) {
  return <StoryCard post={post} variant="secondary" showSave />;
}
