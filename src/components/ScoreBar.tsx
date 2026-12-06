import React from 'react';
import { ReviewScore } from './editorial/ReviewScore';

/** Wrapper retrocompatível para ReviewScore Aether DS. */
export default function ScoreBar({ score }: { score: number }) {
  return <ReviewScore score={score} compact />;
}
