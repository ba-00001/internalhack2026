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
const tdLogo = (domain) => "https://www.google.com/s2/favicons?domain=" + domain + "&sz=128";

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
      body: "DEV: save the post as a draft\nDevRelay: Ship v1.0.0 makes the\nGitHub release it drafts posts from\nEntire: the agent sessions behind it", logos: ["dev.to", "github.com", "entire.com"], logoAt: "br" },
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
    (b.logos || []).forEach((d, i) => { const [x, y, s] = tdLogoPos(b, i); slide.insertImage(tdLogo(d), x, y, s, s).setTitle(TD_TAG); });
  });
  LAYOUT.overlaps.forEach((o) => { const b = txt(o.x, o.y, o.w, o.h, o.text, 7.5, C.navy, true); b.getText().getParagraphStyle().setParagraphAlignment(SlidesApp.ParagraphAlignment.CENTER); });
  LAYOUT.arrows.forEach((a) => {
    const pts = a.via ? [a.from, a.via, a.to] : [a.from, a.to];
    for (let i = 0; i < pts.length - 1; i++) { const ln = slide.insertLine(SlidesApp.LineCategory.STRAIGHT, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]); ln.setWeight(1.25).getLineFill().setSolidFill(C.muted); if (i === pts.length - 2) ln.setEndArrow(SlidesApp.ArrowStyle.FILL_ARROW); ln.setTitle(TD_TAG); }
  });
  const f = LAYOUT.footer; f.logos.forEach((d, i) => slide.insertImage(tdLogo(d), f.x + i * 18, f.y + 3, 14, 14).setTitle(TD_TAG));
  txt(f.x + f.logos.length * 18 + 4, f.y, 326 - f.logos.length * 18, 22, f.text, 7.5, C.muted, false);
  slide.getNotesPage().getSpeakerNotesShape().getText().setText(TD_NOTES);
}

function removeTechDesignSlide() {
  SlidesApp.getActivePresentation().getSlides().forEach((s) => { if (s.getPageElements().some((e) => e.getTitle() === TD_TAG)) s.remove(); });
}
