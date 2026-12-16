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
const logo = (domain) => "https://www.google.com/s2/favicons?domain=" + domain + "&sz=128";
const PARTNERS = [
  ["Gemini API", "gemini.google.com"],
  ["ElevenLabs", "elevenlabs.io"],
  ["MongoDB Atlas", "mongodb.com"],
  ["Tiger Data", "tigerdata.com"],
  ["Vultr", "vultr.com"],
  ["Solana", "solana.com"],
  ["DEV", "dev.to"],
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
    const img = slide.insertImage(logo(domain), x, y, size, size);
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
