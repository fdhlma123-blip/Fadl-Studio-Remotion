const fs = require("fs");

const timeToMs = (t) => {
  const [hms, ms] = t.split(",");
  const [h, m, s] = hms.split(":");
  return parseInt(h) * 3600000 + parseInt(m) * 60000 + parseInt(s) * 1000 + parseInt(ms);
};

const parseSrt = (srt) => {
  const blocks = srt.trim().split(/\n\n+/);
  return blocks
    .map((block) => {
      const lines = block.split("\n").filter(Boolean);
      if (lines.length < 2) return null;
      const timeLine = lines.find((l) => l.includes("-->"));
      if (!timeLine) return null;
      const text = lines.filter((l) => !l.includes("-->") && !/^\d+$/.test(l)).join(" ").trim();
      const [startStr, endStr] = timeLine.split(" --> ");
      return { text, startMs: timeToMs(startStr.trim()), endMs: timeToMs(endStr.trim()) };
    })
    .filter((c) => c && c.text);
};

const [,, srtPath, jsonPath] = process.argv;
if (!fs.existsSync(srtPath)) {
  console.log(`⚠️ SRT not found: ${srtPath}`);
  fs.writeFileSync(jsonPath, "[]");
  process.exit(0);
}
const captions = parseSrt(fs.readFileSync(srtPath, "utf8"));
fs.writeFileSync(jsonPath, JSON.stringify(captions, null, 2));
console.log(`✅ ${captions.length} captions → ${jsonPath}`);
