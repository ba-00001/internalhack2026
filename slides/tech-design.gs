/**
 * Team Ducky pitch: an extra slide after slide 3 with the tech design, partner logos placed where each one is used.
 * MongoDB Atlas and Tiger Data overlap on purpose: a check-in is written to both (who in Atlas, when in Tiger Data).
 * Vercel and Vultr overlap too: either one hosts the same app and /api/partners.
 *
 * How to run it:
 *   1. Open the deck. Extensions > Apps Script. Add a file, paste this whole file, save.
 *   2. Pick addTechDesignSlide in the toolbar and press Run. Allow access to this deck.
 * Run it again any time: it rebuilds its own slide instead of adding another. removeTechDesignSlide takes it out.
 * Everything on the slide is a normal shape, line or image, so you can move or restyle it by hand.
 * slides/tech-design.png is the same layout as a picture (slides/render.js draws it from this file).
 */
const TD_TAG = "ducky-tech-design";
const TD_AFTER = 3; // goes right after slide 3
// Where logo i of box b goes: top right by default, or "left" (bottom left) / "br" (bottom right).
function tdLogoPos(b, i) { const s = 18, bottom = b.y + b.h - s - 6; if (b.logoAt === "left") return [b.x + 8 + i * 22, bottom, s]; return [b.x + b.w - 8 - s - i * 22, b.logoAt === "br" ? bottom : b.y + 6, s]; }
// DevRelay has no icon in Google's favicon service, so its logo (from devrelay.so) is inlined here.
var DEVRELAY_LOGO = "data:image/png;base64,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";
// Slides wants a URL or a blob: inlined logos become a blob.
function logoImage_(src) { return src.indexOf("data:") === 0 ? Utilities.newBlob(Utilities.base64Decode(src.split(",")[1]), "image/png", "logo.png") : src; }
const tdLogo = (domain) => domain === "devrelay.so" ? DEVRELAY_LOGO : "https://www.google.com/s2/favicons?domain=" + domain + "&sz=128";

// Points on a 720 x 405 slide. One source for the deck and the PNG.
const C = { navy: "#0B1F38", ink: "#33475B", muted: "#6B7C8F", blue: "#1F4E99", yellow: "#F8B92A", orange: "#F2762E",
  ai: "#EEF3FF", data1: "#E3F4E8", data2: "#FFF1D6", chain: "#F1EAFE", share: "#FDEDEF", host: "#EAF6FB", app: "#FFFFFF", fb: "#F6F8FA" };
const LAYOUT = {
  title: "How Ducky is built",
  subtitle: "Partner tech where it matters. No keys? Every feature still works on the simulation, labeled Simulated.",
  boxes: [
    { id: "people", x: 24, y: 78, w: 128, h: 262, fill: "#FFF8E6", stroke: C.yellow, title: "People",
      body: "Organizer\nHCM\nHacker\nJudge\nCoach\nMLH staff\nVisitor\n\nOne app, each role sees only its pages" },
    { id: "app", x: 176, y: 78, w: 168, h: 82, fill: C.app, stroke: C.navy, title: "Browser app",
      body: "Static HTML + JS. Ducky chat,\nwalkthrough, every role's pages.\njs/connect.js asks for live calls" },
    { id: "host", x: 176, y: 178, w: 168, h: 82, fill: C.host, stroke: "#4BA3C7", title: "Hosting + /api/partners",
      body: "Same app on Vercel or Vultr. Keys\nstay on the server. Domains from\nGoDaddy Registry and .Tech", logos: ["vercel.com", "vultr.com", "godaddyregistry.com", "get.tech"], logoAt: "br" },
    { id: "fallback", x: 176, y: 278, w: 168, h: 62, fill: C.fb, stroke: C.muted, dash: true, title: "Fallback",
      body: "Ducky.offline(): same answer,\nlabeled Simulated" },
    { id: "ai", x: 370, y: 78, w: 326, h: 76, fill: C.ai, stroke: C.blue, title: "AI",
      body: "Gemini: challenge fit, Ducky drafts a coach approves\nElevenLabs: Ducky reads aloud, venue announcements\nGrok Bot: help desk triage, hourly digest\nSnowflake Cortex: judges' recap, feedback mood", logos: ["gemini.google.com", "elevenlabs.io", "x.ai", "snowflake.com"] },
    { id: "atlas", x: 370, y: 164, w: 212, h: 80, fill: C.data1, stroke: "#13AA52", alpha: 0.85, title: "MongoDB Atlas",
      body: "Shared record, one\ndoc per event. Stale\nsaves never overwrite", logos: ["mongodb.com"], logoAt: "left" },
    { id: "tiger", x: 484, y: 164, w: 212, h: 80, fill: C.data2, stroke: C.orange, alpha: 0.7, title: "Tiger Data",
      body: "time_bucket:\narrivals, judging\npace, event log", logos: ["tigerdata.com"], logoAt: "br", align: "end" },
    { id: "chain", x: 370, y: 252, w: 158, h: 56, fill: C.chain, stroke: "#9945FF", title: "Solana devnet",
      body: "Winner badge memo,\ncheck a badge", logos: ["solana.com"] },
    { id: "share", x: 538, y: 252, w: 158, h: 88, fill: C.share, stroke: "#E0435E", title: "Sharing",
      body: "DEV: save the post as a draft\nDevRelay: Ship v1.0.0 makes the\nGitHub release it drafts posts from\nEntire: the agent sessions behind it", logos: ["dev.to", "devrelay.so", "entire.com"], logoAt: "br" },
  ],
  overlaps: [
    { x: 486, y: 202, w: 94, h: 40, text: "Check-ins:\nwho + when,\ncounted once" },
  ],
  arrows: [
    { from: [152, 119], to: [176, 119] },
    { from: [260, 160], to: [260, 178], label: "" },
    { from: [260, 260], to: [260, 278] },
    { from: [344, 200], to: [370, 110] },
    { from: [344, 210], to: [370, 204] },
    { from: [344, 222], to: [370, 280] },
    { from: [344, 234], to: [538, 326], via: [355, 326] },
  ],
  footer: { x: 370, y: 352, text: "Built with Cursor and GitHub. Tested in Chromium with no keys, so every fallback runs.", logos: ["cursor.com", "github.com"] },
};
const TD_NOTES = [
  "--- Tech design ---",
  "Left to right: who uses it, the app, where it runs, and the partner behind each feature.",
  "Overlaps: Vercel or Vultr host the same app, on a GoDaddy Registry or .Tech domain. Gemini, Grok and Snowflake Cortex share the AI work: each does what it is best at, and every one has a fallback. A check-in goes to MongoDB Atlas (who) and Tiger Data (when), and counts once in both.",
  "Each partner has a connector in connectors/. With its key on the server it calls the real product; without it the app falls back and says Simulated.",
  "Writes that spend credits or post need the event's API token, so the public demo can't spend them.",
].join("\n");

function addTechDesignSlide() {
  const deck = SlidesApp.getActivePresentation();
  removeTechDesignSlide();
  const slide = deck.insertSlide(Math.min(TD_AFTER, deck.getSlides().length), SlidesApp.PredefinedLayout.BLANK);
  const txt = (x, y, w, h, s, size, color, bold) => { const b = slide.insertTextBox(s, x, y, w, h); const st = b.getText().getTextStyle(); st.setFontSize(size).setForegroundColor(color).setBold(!!bold).setFontFamily("Open Sans"); b.setTitle(TD_TAG); return b; };
  txt(24, 12, 672, 30, LAYOUT.title, 22, C.navy, true);
  txt(24, 40, 672, 22, LAYOUT.subtitle, 10, C.muted, false);
  LAYOUT.boxes.forEach((b) => {
    const sh = slide.insertShape(SlidesApp.ShapeType.ROUND_RECTANGLE, b.x, b.y, b.w, b.h);
    sh.getFill().setSolidFill(b.fill, b.alpha || 1); sh.getBorder().setWeight(1.25).getLineFill().setSolidFill(b.stroke);
    if (b.dash) sh.getBorder().setDashStyle(SlidesApp.DashStyle.DASH);
    sh.setContentAlignment(SlidesApp.ContentAlignment.TOP); sh.setTitle(TD_TAG);
    const t = sh.getText(); t.setText(b.title + "\n" + b.body);
    t.getTextStyle().setFontSize(7.5).setForegroundColor(C.ink).setFontFamily("Open Sans");
    t.getRange(0, b.title.length).getTextStyle().setFontSize(10).setBold(true).setForegroundColor(C.navy);
    t.getParagraphStyle().setParagraphAlignment(b.align === "end" ? SlidesApp.ParagraphAlignment.END : SlidesApp.ParagraphAlignment.START);
    (b.logos || []).forEach((d, i) => { const [x, y, s] = tdLogoPos(b, i); slide.insertImage(logoImage_(tdLogo(d)), x, y, s, s).setTitle(TD_TAG); });
  });
  LAYOUT.overlaps.forEach((o) => { const b = txt(o.x, o.y, o.w, o.h, o.text, 7.5, C.navy, true); b.getText().getParagraphStyle().setParagraphAlignment(SlidesApp.ParagraphAlignment.CENTER); });
  LAYOUT.arrows.forEach((a) => {
    const pts = a.via ? [a.from, a.via, a.to] : [a.from, a.to];
    for (let i = 0; i < pts.length - 1; i++) { const ln = slide.insertLine(SlidesApp.LineCategory.STRAIGHT, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]); ln.setWeight(1.25).getLineFill().setSolidFill(C.muted); if (i === pts.length - 2) ln.setEndArrow(SlidesApp.ArrowStyle.FILL_ARROW); ln.setTitle(TD_TAG); }
  });
  const f = LAYOUT.footer; f.logos.forEach((d, i) => slide.insertImage(logoImage_(tdLogo(d)), f.x + i * 18, f.y + 3, 14, 14).setTitle(TD_TAG));
  txt(f.x + f.logos.length * 18 + 4, f.y, 326 - f.logos.length * 18, 22, f.text, 7.5, C.muted, false);
  slide.getNotesPage().getSpeakerNotesShape().getText().setText(TD_NOTES);
}

function removeTechDesignSlide() {
  SlidesApp.getActivePresentation().getSlides().forEach((s) => { if (s.getPageElements().some((e) => e.getTitle() === TD_TAG)) s.remove(); });
}
