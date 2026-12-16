/**
 * Team Ducky pitch, slide 3: a small row of partner and tool logos, plus speaker
 * notes on how each partner would plug in with credits (see docs/partners.md).
 *
 * How to run it:
 *   1. Open the deck "Team Ducky - MLH Internal Hackathon pitch (final)".
 *   2. Extensions > Apps Script. Paste this whole file over Code.gs and save.
 *   3. Pick addSlide3Lineup in the toolbar and press Run. Allow access to this deck.
 *
 * Run it again any time: it replaces its own row and notes instead of adding copies.
 * The row is one group, so you can drag or resize it as one piece on the slide.
 * removeSlide3Lineup takes it all off again.
 */
const SLIDE_NUMBER = 3;
const TAG = "ducky-lineup";
const NOTES_START = "--- Partners, if we had credits ---";

// Logos come from Google's public favicon service, so nothing needs uploading.
// DevRelay has no icon in Google's favicon service, so its logo (from devrelay.so) is inlined here.
var DEVRELAY_LOGO = "data:image/png;base64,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";
// Slides wants a URL or a blob: inlined logos become a blob.
function logoImage_(src) { return src.indexOf("data:") === 0 ? Utilities.newBlob(Utilities.base64Decode(src.split(",")[1]), "image/png", "logo.png") : src; }
const logo = (domain) => domain === "devrelay.so" ? DEVRELAY_LOGO : "https://www.google.com/s2/favicons?domain=" + domain + "&sz=128";
const PARTNERS = [
  ["Gemini API", "gemini.google.com"],
  ["ElevenLabs", "elevenlabs.io"],
  ["MongoDB Atlas", "mongodb.com"],
  ["Tiger Data", "tigerdata.com"],
  ["Vultr", "vultr.com"],
  ["Solana", "solana.com"],
  ["DEV", "dev.to"],
  ["DevRelay", "devrelay.so"],
  ["Grok Bot (SpaceXSI)", "x.ai"],
  ["GoDaddy Registry", "godaddyregistry.com"],
  ["Snowflake", "snowflake.com"],
  [".Tech Domains", "get.tech"],
  ["Entire", "entire.com"],
];
const TOOLS = [
  ["Cursor", "cursor.com"],
  ["Vercel", "vercel.com"],
  ["GitHub", "github.com"],
];

const NOTES = [
  NOTES_START,
  "Gemini API: ranks the prizes a project fits (PrizeFit) and drafts Ducky's answers for a coach to approve.",
  "ElevenLabs: reads Ducky's answers and agenda changes aloud on the venue screen.",
  "MongoDB Atlas: stores the shared record, one document per event, so every role sees the same data.",
  "Tiger Data: time series of check-ins, seats, hardware loans and judge visits, for live charts and the HCM report.",
  "Vultr: hosts the API and webhooks near the event, so organizer sites and Sheets stay in sync.",
  "Solana (devnet): a winner badge or proof of participation after the organizer announces.",
  "DEV: publishes a hacker's project post. Today the app downloads a prefilled DEV draft.",
  "DevRelay: after submit, drafts the launch posts from the v1.0.0 release for the team to approve.",
  "Grok Bot (SpaceXSI): sorts help requests for the coach and writes an hourly update. Built with Cursor, the other half of the raffle.",
  "GoDaddy Registry: finds a free domain for each project and points it at the demo.",
  "Snowflake: Cortex writes a judges' recap of each project and scores hacker feedback while the event runs.",
  ".Tech Domains (Radix): checks free .tech names for each project, no key needed, and gives the DNS record for the demo.",
  "Entire: shows judges the agent sessions behind a project and adds them to the write-up.",
  "Built with Cursor (PrizeFit, demo page), Vercel (hosting, previews) and GitHub.",
  "Today all of this runs on made-up data in the browser. None of the partner calls are live yet.",
].join("\n");

function addSlide3Lineup() {
  const deck = SlidesApp.getActivePresentation();
  const slide = deck.getSlides()[SLIDE_NUMBER - 1];
  if (!slide) throw new Error("This deck has no slide " + SLIDE_NUMBER + ".");
  clearLineup_(slide);

  const W = deck.getPageWidth(), H = deck.getPageHeight();
  const size = 16, gap = 6, labelW = 66, groupGap = 18, y = H - size - 10;
  const parts = [];
  let x = 0;

  const label = (text) => {
    const box = slide.insertTextBox(text, x, y - 2, labelW, size + 4);
    const t = box.getText().getTextStyle();
    t.setFontSize(8).setBold(true).setForegroundColor("#5b6b7c").setFontFamily("Roboto Mono");
    box.getText().getParagraphStyle().setParagraphAlignment(SlidesApp.ParagraphAlignment.END);
    box.setContentAlignment(SlidesApp.ContentAlignment.MIDDLE);
    parts.push(box);
    x += labelW + gap;
  };
  const row = (list) => list.forEach(([name, domain]) => {
    const img = slide.insertImage(logoImage_(logo(domain)), x, y, size, size);
    img.setTitle(name).setDescription(name + " logo");
    parts.push(img);
    x += size + gap;
  });

  label("Partners");
  row(PARTNERS);
  x += groupGap - gap;
  label("Built with");
  row(TOOLS);

  // Center the row at the bottom of the slide, then group it.
  const shift = (W - x) / 2;
  parts.forEach((p) => p.setLeft(p.getLeft() + shift));
  const group = slide.group(parts);
  group.setTitle(TAG).setDescription(TAG);

  const notes = slide.getNotesPage().getSpeakerNotesShape().getText();
  const old = notes.asString(), at = old.indexOf(NOTES_START);
  const keep = (at >= 0 ? old.slice(0, at) : old).replace(/\s+$/, "");
  notes.setText((keep ? keep + "\n\n" : "") + NOTES);
}

function removeSlide3Lineup() {
  const slide = SlidesApp.getActivePresentation().getSlides()[SLIDE_NUMBER - 1];
  clearLineup_(slide);
  const notes = slide.getNotesPage().getSpeakerNotesShape().getText();
  const old = notes.asString(), at = old.indexOf(NOTES_START);
  if (at >= 0) notes.setText(old.slice(0, at).replace(/\s+$/, ""));
}

function clearLineup_(slide) {
  slide.getPageElements().forEach((e) => { if (e.getTitle() === TAG) e.remove(); });
}
