export type VisualAsset = {
  readonly id: string;
  readonly terms: readonly string[];
  readonly icon: string;
  readonly motion: string;
  readonly assetType: string;
};
export const VISUAL_ASSETS: readonly VisualAsset[];
export function selectVisualAssets(text: string): VisualAsset[];
export function validateVisualAssetPlan(text: string, declaredIds: string[]): {
  valid: boolean;
  suggested: string[];
  duplicates: string[];
  unknown: string[];
  missing: string[];
};
