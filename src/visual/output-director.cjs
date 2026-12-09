"use strict";
const { selectTheme } = require("../themes/presets.cjs");
const { selectVisualAssets } = require("./asset-catalog.cjs");

const DIRECTIONS = Object.freeze([
  { id: "technical-diagram", terms: ["تقنية","الإنترنت","شبكة","بيانات","برمجة","خادم","ذكاء اصطناعي","technology","internet","network","server","software"], layout: "diagram", motion: "trace-and-build", graphic: "nodes-and-paths" },
  { id: "scientific-editorial", terms: ["علوم","علم","فضاء","فيزياء","كيمياء","صحة","طب","science","space","physics","chemistry","health"], layout: "editorial", motion: "reveal-and-annotate", graphic: "labels-and-callouts" },
  { id: "cinematic-story", terms: ["قصة","تاريخ","رحلة","مغامرة","طبيعة","ثقافة","history","story","journey","nature","culture"], layout: "cinematic", motion: "parallax-and-match-cut", graphic: "layered-scenes" },
  { id: "product-showcase", terms: ["تطبيق","منتج","هاتف","أندرويد","برنامج","واجهة","product","app","android","mobile","software"], layout: "product-ui", motion: "cursor-and-interface", graphic: "device-and-ui" },
  { id: "business-data", terms: ["مال","اقتصاد","مخزون","ديون","مبيعات","إدارة","finance","business","inventory","debt","sales"], layout: "data-story", motion: "counter-and-chart-build", graphic: "charts-and-ledgers" },
]);
const normalize = (s) => String(s || "").toLocaleLowerCase("ar").normalize("NFKC");
function selectOutputDirection(subject, narration = "") {
  const text = normalize(subject + " " + narration);
  const ranked = DIRECTIONS.map((d) => ({ d, score: d.terms.reduce((n, term) => n + (text.includes(normalize(term)) ? Math.max(1, normalize(term).length) : 0), 0) })).sort((a,b) => b.score-a.score);
  const direction = ranked[0].score > 0 ? ranked[0].d : DIRECTIONS[Array.from(text).reduce((h,c)=>(h*31+c.codePointAt(0))>>>0,0)%DIRECTIONS.length];
  return Object.freeze({
    directionId: direction.id, themeId: selectTheme(text),
    layout: direction.layout, motion: direction.motion, graphic: direction.graphic,
    visualAssets: selectVisualAssets(text).map((asset) => asset.id),
    selection: ranked[0].score > 0 ? "semantic" : "deterministic-fallback",
  });
}
module.exports = { DIRECTIONS, selectOutputDirection };
