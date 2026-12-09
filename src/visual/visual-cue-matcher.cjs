"use strict";
const { selectVisualAssets } = require("./asset-catalog.cjs");
function matchCaptionToVisual(text) {
  const matches=selectVisualAssets(text);
  return matches.length ? matches[0] : null;
}
module.exports={matchCaptionToVisual};
