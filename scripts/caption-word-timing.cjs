"use strict";

const splitCaptionWords = (text) => String(text || "").trim().split(/\\s+/u).filter(Boolean);

const stripArabicDiacritics = (text) =>
  String(text || "").replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "").replace(/\u0640/g, "");

const normalize = (text) => stripArabicDiacritics(text).replace(/[،؛.!؟,:;()[\]{}«»"'"]/gu, "").trim();

const getWordTiming = (text, startMs, endMs, exactWords) => {
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || startMs < 0 || endMs <= startMs) {
    throw new Error("Caption cue has invalid timing");
  }
  const words = splitCaptionWords(text);
  if (words.length === 0) return [];

  if (Array.isArray(exactWords) && exactWords.length) {
    const selected = exactWords.filter((item) =>
      item && Number.isFinite(item.startMs) && Number.isFinite(item.endMs) &&
      item.endMs > startMs && item.startMs < endMs &&
      words.some((word) => normalize(word) === normalize(item.word))
    );
    const exact = [];
    let searchFrom = 0;
    for (const item of selected) {
      const word = words.slice(searchFrom).findIndex((candidate) => normalize(candidate) === normalize(item.word));
      if (word < 0) continue;
      const index = searchFrom + word;
      exact.push({
        word: words[index],
        startMs: Math.max(startMs, item.startMs),
        endMs: Math.min(endMs, item.endMs),
      });
      searchFrom = index + 1;
    }
    if (exact.length === words.length) return exact;
  }

  // Fallback for imported SRT files without provider word-boundary metadata.
  const weights = words.map((word) => Math.max(1, [...normalize(word)].length));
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
