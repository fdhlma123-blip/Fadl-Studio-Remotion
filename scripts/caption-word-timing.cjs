"use strict";

/**
 * Estimated karaoke timing for phrase-level SRT cues.
 * This is a visual pacing estimate, not forced alignment to individual audio words.
 * Replace with true word timestamps when a word-alignment provider is configured.
 */
const splitCaptionWords = (text) => String(text || "").trim().split(/\s+/u).filter(Boolean);

const getWordTiming = (text, startMs, endMs) => {
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || startMs < 0 || endMs <= startMs) {
    throw new Error("Caption cue has invalid timing");
  }
  const words = splitCaptionWords(text);
  if (words.length === 0) return [];
  const weights = words.map((word) => Math.max(1, [...word.replace(/[،؛.!؟,:;()[\]{}«»"']/gu, "")].length));
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  const duration = endMs - startMs;
  let elapsedWeight = 0;
  return words.map((word, index) => {
    const wordStartMs = startMs + (duration * elapsedWeight) / totalWeight;
    elapsedWeight += weights[index];
    const wordEndMs = index === words.length - 1
      ? endMs
      : startMs + (duration * elapsedWeight) / totalWeight;
    return { word, startMs: wordStartMs, endMs: wordEndMs };
  });
};

module.exports = { splitCaptionWords, getWordTiming };
