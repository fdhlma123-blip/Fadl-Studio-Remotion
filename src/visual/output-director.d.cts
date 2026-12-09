import type { ThemeId } from "../themes/presets.cjs";
export type OutputDirection = {
  readonly directionId: string;
  readonly themeId: ThemeId;
  readonly layout: string;
  readonly motion: string;
  readonly graphic: string;
  readonly visualAssets: string[];
  readonly selection: "semantic" | "deterministic-fallback";
};
export const DIRECTIONS: readonly Readonly<{id:string;terms:readonly string[];layout:string;motion:string;graphic:string}>[];
export function selectOutputDirection(subject:string,narration?:string):OutputDirection;
