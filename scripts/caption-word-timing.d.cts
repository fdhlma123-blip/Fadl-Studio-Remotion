export type WordCue = { word: string; startMs: number; endMs: number };
export function splitCaptionWords(text: string): string[];
export function getWordTiming(text: string, startMs: number, endMs: number, exactWords?: WordCue[]): WordCue[];
