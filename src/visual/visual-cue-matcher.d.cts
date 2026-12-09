export type VisualAsset = { id:string; terms:string[]; icon:string; motion:string; assetType:string };
export function matchCaptionToVisual(text:string):VisualAsset|null;
