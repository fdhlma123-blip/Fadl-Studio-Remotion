const fs = require("fs");

const timeToMs = (time) => {
  const [hms, fraction] = time.trim().replace(".", ",").split(",");
  const [hours, minutes, seconds] = hms.split(":").map(Number);
  return hours * 3600000 + minutes * 60000 + seconds * 1000 + Number(fraction || "0");
};

const stripArabicDiacritics = (text) =>
  text.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "").replace(/\u0640/g, "");

const parseSrt = (source, wordCues = []) => {
  const normalized = source.replace(/\r\n?/g, "\n").trim();
  if (!normalized) return [];

  return normalized.split(/\n{2,}/).map((block) => {
    const timing = block.match(
      /(\d{2}:\d{2}:\d{2}[,.]\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}[,.]\d{3})/
    );
    if (!timing) return null;
    const text = block.split("\n")
      .filter((line) => !/^\s*\d+\s*$/.test(line) && !line.includes("-->"))
      .join(" ").trim();
    if (!text) return null;
    const startMs = timeToMs(timing[1]);
    const endMs = timeToMs(timing[2]);
    const words = wordCues.filter((word) =>
      word.endMs > startMs && word.startMs < endMs
    );
    return { text: stripArabicDiacritics(text), startMs, endMs, ...(words.length ? { words } : {}) };
  }).filter(Boolean);
};

const [, , srtPath, jsonPath, wordsPath] = process.argv;
if (!srtPath || !jsonPath) {
  console.error("Usage: node scripts/srt-to-captions.js <input.srt> <output.json> [word-boundaries.json]");
  process.exit(1);
}
if (!fs.existsSync(srtPath)) {
  console.error(`SRT not found: ${srtPath}`);
  fs.writeFileSync(jsonPath, "[]");
  process.exit(0);
}
const wordCues = wordsPath && fs.existsSync(wordsPath)
  ? JSON.parse(fs.readFileSync(wordsPath, "utf8"))
  : [];
const captions = parseSrt(fs.readFileSync(srtPath, "utf8"), wordCues);
fs.writeFileSync(jsonPath, JSON.stringify(captions, null, 2) + "\n");
console.log(`✓ ${captions.length} captions -> ${jsonPath} (${wordCues.length} word boundaries)`);
