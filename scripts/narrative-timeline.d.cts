export type CaptionCue = { text: string; startMs: number; endMs: number };
export type SceneAnchor = { id: string; terms: string[]; fallbackFrame: number };
export function findCue(cues: CaptionCue[], terms: string[]): CaptionCue | undefined;
export function resolveCueFrame(cues: CaptionCue[], terms: string[], fallbackFrame: number, fps: number): number;
export function buildSceneTimeline(options: {
  cues: CaptionCue[];
  anchors: SceneAnchor[];
  fps: number;
  durationSeconds: number;
  minSceneSeconds?: number;
}): { starts: number[]; durations: number[]; totalFrames: number; missingAnchors: string[] };
export function validateCues(cues: CaptionCue[]): { count: number; durationMs: number };
