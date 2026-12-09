export type ThemeId = "midnight-circuit" | "daylight-lab" | "ember-story";
export type ThemePreset = {
  readonly background: string;
  readonly panel: string;
  readonly panelAlt: string;
  readonly ink: string;
  readonly muted: string;
  readonly accent: string;
  readonly blue: string;
  readonly line: string;
  readonly grid: string;
};
export const THEME_PRESETS: Readonly<Record<ThemeId, ThemePreset>>;
export function selectTheme(input: string): ThemeId;
export function getTheme(id: ThemeId): ThemePreset;
