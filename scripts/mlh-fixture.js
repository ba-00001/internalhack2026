// Writes v1/events/palmetto-hacks/mlh-mock.json: the sample event after the full walkthrough, in the
// mock contract from docs/mlh-data-map.md. Made-up people and fake ids only. npm run fixture
const fs = require("fs"), path = require("path"), D = require("../js/store.js");
const s = D.runTo(D.STEPS.length);
[["h01", 5], ["h03", 4], ["h06", 5], ["h08", 3], ["h11", 4]].forEach(([id, r]) => D.sendFeedback(s, id, r, ""));
const out = D.mlhTables(s);
out.survey_answers.push(...[9, 10, 7, 8, 6].map((value) => ({ question_id: "sq_recommend", value })));
out.challenge_entries.push({ article_id: "art_demo_001", challenge_id: "chl_demo_001" });
const file = path.join(__dirname, "..", "v1", "events", "palmetto-hacks", "mlh-mock.json");
fs.writeFileSync(file, JSON.stringify({ note: "Mock contract for demos. Not MLH's real schema. Made-up data.", ...out }, null, 2) + "\n");
console.log("Wrote " + path.relative(process.cwd(), file));
