"use strict";

/**
 * Shared narration timeline utilities.
 * All timestamps are milliseconds until converted to composition frames.
 */
const findCue = (cues, terms) => {
  const normalizedTerms = terms.map((term) => term.toLocaleLowerCase("ar"));
  return cues.find((cue) => {
    const text = String(cue.text || "").toLocaleLowerCase("ar");
    return normalizedTerms.some((term) => text.includes(term));
  });
};

const resolveCueFrame = (cues, terms, fallbackFrame, fps) => {
  const cue = findCue(cues, terms);
  return cue ? Math.round((cue.startMs / 1000) * fps) : fallbackFrame;
};

const buildSceneTimeline = ({ cues, anchors, fps, durationSeconds, minSceneSeconds = 1 }) => {
  if (!Number.isFinite(fps) || fps <= 0) throw new Error("fps must be a positive number");
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) throw new Error("durationSeconds must be positive");
  if (!Array.isArray(anchors) || anchors.length === 0) throw new Error("anchors must be a non-empty array");

  const totalFrames = Math.round(durationSeconds * fps);
  const minimumFrames = Math.max(1, Math.round(minSceneSeconds * fps));
  if (anchors.length * minimumFrames > totalFrames) {
    throw new Error("Composition is too short for the requested minimum scene duration");
  }

  const missingAnchors = [];
  const rawStarts = anchors.map((anchor, index) => {
    const cue = findCue(cues, anchor.terms);
    if (!cue) missingAnchors.push(anchor.id);
    const fallback = Number.isFinite(anchor.fallbackFrame) ? anchor.fallbackFrame : index * minimumFrames;
    return cue ? Math.round((cue.startMs / 1000) * fps) : fallback;
  });

  const starts = rawStarts.map((raw, index) => {
    const lowerBound = index === 0 ? 0 : startsPlaceholder(index - 1) + minimumFrames;
    const upperBound = totalFrames - (anchors.length - index) * minimumFrames;
    return Math.min(upperBound, Math.max(lowerBound, Math.round(raw)));
  });

  function startsPlaceholder(index) {
    return starts[index];
  }

  const durations = starts.map((start, index) => (starts[index + 1] ?? totalFrames) - start);
  if (starts[0] !== 0) starts[0] = 0;
  if (durations.some((duration) => duration < minimumFrames)) {
    throw new Error("Resolved scene timeline contains a scene shorter than its minimum duration");
  }
  return { starts, durations, totalFrames, missingAnchors };
};

const validateCues = (cues) => {
  if (!Array.isArray(cues)) throw new Error("Caption cues must be an array");
  let previousStart = -1;
  for (const [index, cue] of cues.entries()) {
    if (!cue || typeof cue.text !== "string" || !cue.text.trim()) throw new Error(`Cue ${index} has no text`);
    if (!Number.isFinite(cue.startMs) || !Number.isFinite(cue.endMs) || cue.startMs < 0 || cue.endMs <= cue.startMs) {
      throw new Error(`Cue ${index} has invalid timestamps`);
    }
    if (cue.startMs < previousStart) throw new Error(`Cue ${index} is out of chronological order`);
    previousStart = cue.startMs;
  }
  return { count: cues.length, durationMs: cues.length ? Math.max(...cues.map((cue) => cue.endMs)) : 0 };
};

module.exports = { findCue, resolveCueFrame, buildSceneTimeline, validateCues };
