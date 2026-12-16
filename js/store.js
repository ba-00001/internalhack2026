/* OrganizerHQ Ducky: shared event record and rules.
   Every role reads and writes this one record. No network calls. All people and teams are made up. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Ducky = factory();
})(this, function () {
  "use strict";

  const HERO = "h01";
  const HERO_PROJECT = "p01";
  const STAFF = { organizer: "Rosa Delgado", hcm: "Dana Whitfield", coach: "Sam Okafor" };

  /* ---------- application form ---------- */
  const FORM = [
    { id: "basics", title: "Event", fields: [
      { id: "type", label: "What are you running?", kind: "select", options: ["One-day hackathon (3 to 12 hours)", "Weekend hackathon (24 to 48 hours)"], req: true },
      { id: "name", label: "Event name", req: true },
      { id: "description", label: "Description", kind: "area", req: true, help: "Two or three sentences. MLH may reuse it publicly." },
      { id: "date", label: "Date", kind: "date", req: true },
      { id: "start", label: "Start", kind: "time", req: true },
      { id: "end", label: "End", kind: "time", req: true },
      { id: "format", label: "Format", kind: "select", options: ["In person", "Hybrid", "Digital"], req: true },
      { id: "website", label: "Event website" },
    ] },
    { id: "contact", title: "Organizer", fields: [
      { id: "lead", label: "Lead organizer", req: true },
      { id: "email", label: "Team email", kind: "email", req: true },
      { id: "org", label: "Organization", req: true },
      { id: "orgType", label: "Organization type", kind: "select", options: ["Student organization, university", "Student organization, high school", "Meetup or professional group", "Company", "Other"], req: true },
    ] },
    { id: "audience", title: "Hackers", fields: [
      { id: "target", label: "Attendance target", kind: "number", req: true },
      { id: "eligible", label: "Who can attend", kind: "select", options: ["University students", "University and high school students", "All students and recent graduates", "Anyone"], req: true },
      { id: "focus", label: "Main focus", kind: "select", options: ["None", "Beginner", "AI", "Hardware", "Healthcare", "Cybersecurity", "Game jam", "Diversity"] },
      { id: "regType", label: "Event visibility", kind: "select", options: ["Public", "Private"], req: true },
    ] },
    { id: "venue", title: "Venue", fields: [
      { id: "venueName", label: "Venue name", req: true },
      { id: "venueAddress", label: "Address", req: true },
      { id: "venueCapacity", label: "Most people the venue allows", kind: "number", req: true },
      { id: "venueProof", label: "Booking status", kind: "select", options: ["Confirmed in writing", "Requested", "Not started"], req: true },
    ] },
    { id: "shipping", title: "Shipping", fields: [
      { id: "shipName", label: "Who receives packages", req: true, help: "Add the event name so the box does not get lost." },
      { id: "shipAddress", label: "Shipping address", req: true },
      { id: "shipEmail", label: "Email for tracking numbers", kind: "email", req: true },
    ] },
    { id: "support", title: "MLH support", fields: [
      { id: "partner", label: "Partner you would like", kind: "select", options: ["No preference", "Google Gemini", "ElevenLabs", "Snowflake", "GitHub Copilot"], req: true, help: "MLH makes the final match." },
      { id: "hardwareLab", label: "Hardware lab", kind: "select", options: ["Yes please", "Undecided", "No thank you"], req: true },
      { id: "badges", label: "Lanyards and badges", kind: "select", options: ["Yes please", "Undecided", "No thank you"] },
      { id: "questions", label: "Questions for MLH", kind: "area" },
    ] },
    { id: "agree", title: "Agreements", fields: [
      { id: "coc", label: "We will follow and enforce the MLH Code of Conduct", kind: "check", req: true },
      { id: "checkin", label: "We will check hackers in on OrganizerHQ at the venue", kind: "check", req: true },
      { id: "submit", label: "Every project will be submitted through MLH Challenges", kind: "check", req: true },
      { id: "photos", label: "We will share event photos and receipts after the event", kind: "check", req: true },
    ] },
  ];
  const FIELD = {};
  FORM.forEach((s) => s.fields.forEach((f) => { FIELD[f.id] = Object.assign({ section: s.id, sectionTitle: s.title }, f); }));

  const LAST_EVENT = {
    venueName: "Palmetto Student Center", venueAddress: "100 Palmetto Way, Miami, FL 33100", venueCapacity: 30,
    venueProof: "Confirmed in writing", shipName: "Rosa Delgado, Palmetto Hacks",
    shipAddress: "100 Palmetto Way, Mailroom 4, Miami, FL 33100", shipEmail: "team@palmettohack.example",
  };

  /* ---------- seed people and projects ---------- */
  const NAMES = ["Maya Torres", "Leo Park", "Amara Diallo", "Jonah Reyes", "Priyanka Nair", "Theo Lindqvist", "Sofia Marchetti", "Kenji Arai", "Nadia Haddad", "Marcus Bell", "Ines Carvalho", "Ravi Menon", "Grace Adeyemi", "Owen Fletcher", "Lucia Romero", "Tomas Novak", "Casey Lin", "Yara Saleh", "Dev Kapoor", "Hana Sato", "Elliot Crane", "Zoe Baptiste", "Mateo Vargas", "Aisha Rahman", "Finn Gallagher", "Camila Ortiz", "Bao Tran", "Ruth Mensah", "Isaac Stern", "Noor Aziz"];
  const SCHOOLS = ["Palmetto University", "Bayshore College", "Gulfstream State", "Coral Ridge High School"];

  const PROJECTS = [
    { id: "p01", name: "TideTable", pitch: "Tells you which streets on your route will flood at the next high tide.", team: ["h01", "h02"], stack: ["Python", "Raspberry Pi", "Gemini API"], tracks: ["c_overall", "c_beginner", "c_gemini"], proof: { c_gemini: "Gemini reads a street photo and returns a water level" }, repo: "https://example.com/tidetable", demo: "https://example.com/tidetable/demo", power: true },
    { id: "p02", name: "Queue Cat", pitch: "Text a number, skip the food line.", team: ["h03", "h04", "h05"], stack: ["Node", "SQLite"], tracks: ["c_overall", "c_beginner"], proof: {}, repo: "https://example.com/queuecat", demo: "https://example.com/queuecat/demo" },
    { id: "p03", name: "Loud Library", pitch: "Turns lecture notes into a podcast you can argue with.", team: ["h06", "h07"], stack: ["Next.js", "ElevenLabs", "Gemini API"], tracks: ["c_overall", "c_eleven", "c_gemini"], proof: { c_eleven: "Two ElevenLabs voices debate the notes", c_gemini: "Gemini writes the debate script" }, repo: "https://example.com/loud", demo: "https://example.com/loud/demo" },
    { id: "p04", name: "Benchmate", pitch: "Finds a lab partner who is free when you are.", team: ["h08", "h09", "h10"], stack: ["React", "Supabase"], tracks: ["c_overall"], proof: {}, repo: "https://example.com/benchmate", demo: "https://example.com/benchmate/demo", access: true },
    { id: "p05", name: "Sprout Scout", pitch: "Points a webcam at a plant and tells you what it needs.", team: ["h11", "h12"], stack: ["Arduino", "Python", "Gemini API"], tracks: ["c_overall", "c_gemini"], proof: { c_gemini: "Gemini identifies the plant from a webcam frame" }, repo: "https://example.com/sprout", demo: "", power: true },
    { id: "p06", name: "Say It Back", pitch: "Pronunciation practice that answers in a friendly voice.", team: ["h13", "h14"], stack: ["Flutter", "ElevenLabs"], tracks: ["c_overall", "c_beginner", "c_eleven"], proof: { c_eleven: "ElevenLabs reads each phrase at two speeds" }, repo: "https://example.com/sayitback", demo: "https://example.com/sayitback/demo" },
    { id: "p07", name: "Lost and Pound", pitch: "One board for every lost item on campus.", team: ["h15", "h16"], stack: ["Django", "Postgres"], tracks: ["c_overall", "c_beginner"], proof: {}, repo: "https://example.com/lostpound", demo: "https://example.com/lostpound/demo" },
    { id: "p08", name: "Rollcall", pitch: "Plans carpools to a hackathon by who lives on the way.", team: ["h17", "h18", "h19"], stack: ["Vue", "Gemini API"], tracks: ["c_overall", "c_gemini"], proof: { c_gemini: "Gemini turns free text into pickup times" }, repo: "https://example.com/rollcall", demo: "https://example.com/rollcall/demo" },
    { id: "p09", name: "Pocket Referee", pitch: "Explains the call on the field in one sentence.", team: ["h20", "h21"], stack: ["Swift", "Gemini API"], tracks: ["c_overall", "c_gemini"], proof: { c_gemini: "Gemini explains a rule from a short clip" }, repo: "https://example.com/referee", demo: "https://example.com/referee/demo" },
    { id: "p10", name: "Night Shift", pitch: "A quiet alarm for roommates on different schedules.", team: ["h22", "h23"], stack: ["Raspberry Pi", "Node"], tracks: ["c_overall", "c_beginner"], proof: {}, repo: "https://example.com/nightshift", demo: "https://example.com/nightshift/demo", power: true },
    { id: "p11", name: "Bus Whisperer", pitch: "Calls you when your bus is two stops away.", team: ["h24", "h25", "h26"], stack: ["Go", "ElevenLabs"], tracks: ["c_overall", "c_eleven"], proof: { c_eleven: "ElevenLabs makes the phone alert sound human" }, repo: "https://example.com/bus", demo: "https://example.com/bus/demo" },
    { id: "p12", name: "Second Helping", pitch: "Posts leftover event food before it gets thrown out.", team: ["h27", "h28"], stack: ["React Native", "Firebase"], tracks: ["c_overall", "c_beginner"], proof: {}, repo: "https://example.com/helping", demo: "https://example.com/helping/demo" },
    { id: "p13", name: "Map of Maybe", pitch: "A map of places you keep saying you will visit.", team: ["h29", "h30"], stack: ["Svelte"], tracks: ["c_overall"], proof: {}, repo: "", demo: "" },
  ];
  /* what the other judges will score, 1 to 5, before per-judge variation */
  const QUALITY = { p01: 4, p02: 4, p03: 5, p04: 3, p05: 4, p06: 4, p07: 3, p08: 3, p09: 4, p10: 3, p11: 4, p12: 4, p13: 2 };

  const JUDGES = [
    { id: "j1", name: "Priya Shah", from: "Harbor Robotics", on: true, conflicts: [] },
    { id: "j2", name: "Evan Brooks", from: "Palmetto University", on: true, conflicts: ["p04"] },
    { id: "j3", name: "Noah Castillo", from: "Bright Transit", on: true, conflicts: [] },
    { id: "j4", name: "Lena Fischer", from: "Civic Data Lab", on: true, conflicts: [] },
    { id: "j5", name: "Omar Haddock", from: "Gulfstream State", on: false, conflicts: [] },
  ];
  const HARDWARE = [
    { id: "g_pi", name: "Raspberry Pi 4B kit", total: 9 }, { id: "g_ard", name: "Arduino with base shield", total: 12 },
    { id: "g_cam", name: "Logitech webcam", total: 8 }, { id: "g_nest", name: "Google Nest Mini", total: 4 },
    { id: "g_jbl", name: "JBL Go 3 speaker", total: 2 }, { id: "g_bread", name: "Breadboard", total: 10 },
  ];
  const ROOMS = [
    { id: "r_main", name: "Main Hall", tables: 8, people: 36, power: true, access: true },
    { id: "r_141", name: "Room 141", tables: 4, people: 12, power: true, access: false },
    { id: "r_b", name: "Studio B", tables: 3, people: 9, power: false, access: true },
  ];
  const t = (h, m) => h * 60 + (m || 0);
  const SCHEDULE = [
    { id: "s1", title: "Doors and check-in", type: "Logistics", start: t(9), end: t(9, 45), roomId: "r_main" },
    { id: "s2", title: "Opening ceremony", type: "Ceremony", start: t(9, 45), end: t(10, 10), roomId: "r_main" },
    { id: "s3", title: "Find a team", type: "Logistics", start: t(10, 10), end: t(10, 30), roomId: "r_main" },
    { id: "s4", title: "First call to the Gemini API", type: "Workshop", start: t(11), end: t(11, 45), roomId: "r_141", speaker: "Sam Okafor", capacity: 10 },
    { id: "s5", title: "Lunch", type: "Meal", start: t(12, 30), end: t(13, 15), roomId: "r_main" },
    { id: "s6", title: "Submissions close", type: "Deadline", start: t(15), end: t(15), roomId: "" },
    { id: "s7", title: "Project expo and judging", type: "Judging", start: t(15, 15), end: t(16), roomId: "r_main" },
    { id: "s8", title: "Closing and winners", type: "Ceremony", start: t(16, 30), end: t(17), roomId: "r_main" },
  ];
  const MLH_SESSIONS = [
    { title: "Cup stacking", type: "Mini-event", mins: 30, capacity: 24 },
    { title: "Werewolf", type: "Mini-event", mins: 45, capacity: 20 },
    { title: "Slideshow karaoke", type: "Mini-event", mins: 45, capacity: 30 },
    { title: "TechTogether meetup", type: "Mini-event", mins: 30, capacity: 20 },
    { title: "Build faster with GitHub Copilot", type: "Workshop", mins: 45, capacity: 12 },
  ];
  /* MLH partner prizes. Prize items are examples from a past event page; MLH sets them for each event. */
  const PARTNERS = {
    c_gemini: { tech: "Gemini API", name: "Best Use of Gemini API", prize: "MLH swag kits", about: "Use Gemini in a way the project could not do without.", does: "You send text, an image or audio with a prompt. The model sends back text or structured JSON your code can use.", docs: "https://ai.google.dev/gemini-api/docs",
      ask: ["Where in your code does the Gemini call happen?", "What do you send, and what do you get back?", "What happens when the answer is wrong?"],
      stuck: ["API key not set in the environment", "Asking for JSON but parsing plain text", "Free-tier rate limit during testing"], first: "Run one request with a short prompt and print the raw response." },
    c_eleven: { tech: "ElevenLabs", name: "Best Use of ElevenLabs", prize: "Wireless earbuds", about: "Give the project a natural-sounding voice.", does: "You send text and a voice ID. It returns an audio file or stream you can play in the app.", docs: "https://elevenlabs.io/docs",
      ask: ["Is the audio made live or saved ahead of time?", "Why does a voice make this better than text?", "What plays if the request fails?"],
      stuck: ["Browser blocks audio until the user clicks", "Character quota used up while testing", "Wrong voice ID"], first: "Generate one short sentence and play the saved file." },
    c_mongo: { tech: "MongoDB Atlas", name: "Best Use of MongoDB Atlas", prize: "M5Stack IoT kit", about: "Store and query your data in Atlas.", does: "A hosted document database. Your app connects with a connection string and saves JSON-like records.", docs: "https://www.mongodb.com/docs/atlas/",
      ask: ["What does one record look like?", "Which query matters most to the app?", "Why documents instead of tables?"], stuck: ["IP address not on the access list", "Password in the connection string not encoded", "Connecting from the browser instead of a server"], first: "Insert one record, then read it back." },
    c_solana: { tech: "Solana", name: "Best Use of Solana", prize: "Hardware wallets", about: "Use the network for something that needs it.", does: "A public blockchain. Your app sends signed transactions, and anyone can verify them.", docs: "https://solana.com/docs",
      ask: ["What goes on chain, and why does it need to?", "Are you on devnet?", "Who signs the transaction?"], stuck: ["Wallet set to the wrong network", "No devnet SOL for fees", "Reading data before the transaction is confirmed"], first: "Send one devnet transaction and open it in an explorer." },
    c_tiger: { tech: "Tiger Data", name: "Best Use of Tiger Data", prize: "Stream Deck Mini", about: "Do something useful with time-based data.", does: "Managed PostgreSQL built for time-series data. You use normal SQL.", docs: "https://docs.tigerdata.com/",
      ask: ["What changes over time in your data?", "Which chart or alert does it power?", "How much data did you load?"], stuck: ["SSL setting missing in the connection", "Timestamps without a time zone", "No data to show in the demo"], first: "Create one table, add ten rows with timestamps and group them by hour." },
    c_vultr: { tech: "Vultr", name: "Best Use of Vultr", prize: "Assorted prizes", about: "Run the project on Vultr's cloud.", does: "Cloud servers and GPUs you start from a dashboard or an API.", docs: "https://docs.vultr.com/",
      ask: ["What runs on the server?", "Is the demo using it right now?", "Why not run it on your laptop?"], stuck: ["Firewall blocks the port", "App only listens on localhost", "No domain or HTTPS for the demo"], first: "Start one server and load a hello page from a phone." },
  };
  const DEFAULT_PARTNERS = ["c_gemini", "c_eleven"];
  /* rubric from MLH's Expo Judging template. Judges use it to find their own top 3. Only the top 3 count. */
  const CRITERIA = [
    { id: "completion", label: "Completion", help: "Does it work? Did they finish what they set out to do?" },
    { id: "originality", label: "Originality", help: "Has this been done before? How creative is the solution?" },
    { id: "learning", label: "Learning", help: "Did the team stretch themselves?" },
    { id: "design", label: "Design", help: "Did they think about the person using it?" },
    { id: "technology", label: "Technology", help: "How hard was the technical problem?" },
  ];
  const CODE_CHECKS = ["Work started during the event", "README does not mention another event", "Every teammate contributed, or explained why not", "Not submitted to an earlier hackathon"];

  /* ---------- state ---------- */
  const clone = (x) => JSON.parse(JSON.stringify(x));
  function seed() {
    return {
      v: 2, clock: t(8, 30), log: [],
      event: { slug: "palmetto-hacks", published: false, announced: false, submissionsOpen: false },
      app: { status: "draft", notes: [], hcm: null, coach: null,
        data: { type: FIELD.type.options[0], name: "Palmetto Hacks", description: "One day, one idea, one working demo. Palmetto Hacks is a free build day for students in Miami, with workshops, a hardware lab and a project expo.", date: "2027-01-23", start: "09:00", end: "17:00", format: "In person", website: "https://palmettohack.example", lead: "Rosa Delgado", email: "team@palmettohack.example", org: "Palmetto Builders Club", orgType: FIELD.orgType.options[0], target: 40, eligible: "All students and recent graduates", focus: "Beginner", regType: "Public", partner: "Google Gemini", hardwareLab: "Yes please", badges: "Yes please", coc: true, checkin: true, submit: true, photos: true } },
      rooms: [], sessions: [], challenges: [],
      people: NAMES.map((name, i) => ({ id: "h" + String(i + 1).padStart(2, "0"), name, email: name.toLowerCase().replace(/[^a-z]+/g, ".") + "@hacker.example", school: SCHOOLS[i % 4], registeredAt: null, checkedIn: null })),
      projects: PROJECTS.map((p) => Object.assign({ status: "draft", receipt: null, note: "", room: null, table: null, power: false, access: false }, clone(p))),
      judges: clone(JUDGES), judging: { target: 3, size: 5, minutes: 4, window: 45, closed: null }, sets: [], catPicks: {}, tablesPublished: false, unplaced: [],
      awards: {}, hardware: clone(HARDWARE), loans: [], help: [], codes: [], feedback: [],
      report: { notes: "", approved: false, at: null },
    };
  }

  /* ---------- helpers ---------- */
  const ok = (msg) => ({ ok: true, msg });
  const no = (msg) => ({ ok: false, msg });
  const person = (s, id) => s.people.find((p) => p.id === id);
  const project = (s, id) => s.projects.find((p) => p.id === id);
  const room = (s, id) => s.rooms.find((r) => r.id === id);
  const challenge = (s, id) => s.challenges.find((c) => c.id === id);
  const judge = (s, id) => s.judges.find((j) => j.id === id);
  const tracksOf = (s, p) => p.tracks.filter((c) => challenge(s, c));
  const log = (s, who, what) => { s.log.unshift({ at: s.clock, who, what }); s.log = s.log.slice(0, 40); };
  const uid = (s, pre) => { s.n = (s.n || 100) + 1; return pre + s.n; };
  function time(m) { const h = Math.floor(m / 60), mm = String(m % 60).padStart(2, "0"); return ((h + 11) % 12 + 1) + ":" + mm + (h < 12 ? " AM" : " PM"); }
  const hhmm = (m) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
  const mins = (v) => { const a = String(v || "").split(":"); return a.length === 2 ? Number(a[0]) * 60 + Number(a[1]) : NaN; };

  /* how many judges have finished looking at a project, and how many have it in hand */
  const visits = (s, pid) => s.sets.filter((x) => x.status === "done" && x.tables.includes(pid)).length;
  const inHand = (s, pid) => s.sets.filter((x) => x.status === "out" && x.tables.includes(pid)).length;

  /* one count function for every page, report and export */
  function counts(s) {
    const reg = s.people.filter((p) => p.registeredAt !== null);
    return {
      registered: reg.length, checkedIn: reg.filter((p) => p.checkedIn).length,
      projects: s.projects.filter((p) => p.status !== "draft").length,
      accepted: s.projects.filter((p) => p.status === "accepted").length,
      drafts: s.projects.filter((p) => p.status === "draft" && p.team.some((id) => person(s, id).registeredAt !== null)).length,
      visitsDone: s.sets.filter((x) => x.status === "done").reduce((n, x) => n + x.tables.length, 0),
      visitsNeed: s.projects.filter((p) => p.status === "accepted").length * s.judging.target,
      covered: s.projects.filter((p) => p.status === "accepted" && visits(s, p.id) >= s.judging.target).length,
      awards: Object.values(s.awards).filter((a) => a.projectId).length,
      gearOut: s.loans.filter((l) => l.status === "out").reduce((n, l) => n + l.qty - l.returned, 0),
      helpOpen: s.help.filter((h) => h.status !== "closed").length,
    };
  }
  const PHASES = ["Apply", "MLH review", "Set up", "Registration", "Hacking", "Judging", "Wrap up"];
  function phase(s) {
    if (s.event.announced) return 6;
    if (s.tablesPublished) return 5;
    if (s.event.published) return s.people.some((p) => p.checkedIn) ? 4 : 3;
    if (s.app.status === "approved") return 2;
    return s.app.status === "submitted" ? 1 : 0;
  }

  /* ---------- application ---------- */
  function missing(s) {
    const out = [];
    FORM.forEach((sec) => sec.fields.forEach((f) => {
      const v = s.app.data[f.id];
      if (f.req && (v === undefined || v === "" || v === null || v === false)) out.push(f.id);
    }));
    return out;
  }
  function setField(s, id, value) {
    const f = FIELD[id];
    if (!f) return no("That field does not exist.");
    if (s.app.status === "submitted" || s.app.status === "approved") return no("This application is locked while MLH has it.");
    s.app.data[id] = f.kind === "number" ? (value === "" ? "" : Math.max(0, Math.round(Number(value) || 0))) : f.kind === "check" ? Boolean(value) : String(value);
    s.app.notes.filter((n) => n.field === id).forEach((n) => { n.fixed = true; });
    return ok("Saved");
  }
  function copyLast(s) {
    if (s.app.status === "submitted" || s.app.status === "approved") return no("This application is locked while MLH has it.");
    Object.keys(LAST_EVENT).forEach((k) => { s.app.data[k] = LAST_EVENT[k]; });
    return ok("Venue and shipping copied from your last event. Check them before you send.");
  }
  function sendApp(s) {
    if (s.app.status === "submitted" || s.app.status === "approved") return no("MLH already has this application.");
    const m = missing(s);
    if (m.length) return no("Still needed: " + m.map((id) => FIELD[id].label.toLowerCase()).join(", ") + ".");
    const d = s.app.data;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.shipEmail)) return no("Check the email addresses. One of them is not complete.");
    if (!(mins(d.end) > mins(d.start))) return no("The event has to end after it starts.");
    if (!(d.target > 0) || !(d.venueCapacity > 0)) return no("The attendance target and the venue limit have to be more than 0.");
    const open = s.app.notes.filter((n) => !n.fixed);
    if (open.length) return no("Update " + open.map((n) => FIELD[n.field].label.toLowerCase()).join(", ") + " before you send it back.");
    const again = s.app.status === "changes";
    s.app.status = "submitted"; s.app.hcm = STAFF.hcm;
    log(s, STAFF.organizer, again ? "sent the application back with the change" : "sent the application");
    return ok((again ? "Sent back to " : "Sent. ") + (again ? STAFF.hcm + "." : STAFF.hcm + " is your Hackathon Community Manager."));
  }
  function askChange(s, field, text) {
    if (s.app.status !== "submitted") return no("There is nothing to review right now.");
    if (!FIELD[field]) return no("Pick the field that needs a change.");
    if (!String(text || "").trim()) return no("Tell the organizer what to change.");
    s.app.notes.push({ field, text: String(text).trim(), fixed: false, by: STAFF.hcm });
    s.app.status = "changes";
    log(s, STAFF.hcm, "asked for a change to " + FIELD[field].label.toLowerCase());
    return ok("Sent back to " + STAFF.organizer + " with your note.");
  }
  function approveApp(s) {
    if (s.app.status !== "submitted") return no("There is nothing to approve right now.");
    s.app.status = "approved"; s.app.coach = STAFF.coach;
    s.challenges = [{ id: "c_overall", name: "Overall", by: "local", prize: "Trophy and first pick of swag", about: "The best project of the day." }].concat(DEFAULT_PARTNERS.map(partnerChallenge));
    log(s, STAFF.hcm, "approved the event and assigned " + STAFF.coach + " as coach");
    return ok("Approved. " + STAFF.coach + " is the coach. MLH partner prizes were added.");
  }

  const partnerChallenge = (id) => ({ id, name: PARTNERS[id].name, by: "mlh", prize: PARTNERS[id].prize, about: PARTNERS[id].about });
  function setPartner(s, role, id, on) {
    if (role !== "hcm") return no("MLH decides which partner prizes an event gets."); if (!isApproved(s)) return no("Approve the event first."); if (!PARTNERS[id]) return no("That partner is not in the list.");
    if (s.event.published) return no("Hackers can already see the prizes, so the list is locked.");
    if (on && !challenge(s, id)) s.challenges.push(partnerChallenge(id)); if (!on) s.challenges = s.challenges.filter((c) => c.id !== id);
    return ok(PARTNERS[id].name + (on ? " added." : " removed."));
  }

  /* ---------- setup ---------- */
  const isApproved = (s) => s.app.status === "approved";
  function useRooms(s) {
    if (!isApproved(s)) return no("MLH has to approve the event first.");
    ROOMS.forEach((r) => { if (!room(s, r.id)) s.rooms.push(clone(r)); });
    s.sessions.forEach((x) => { if (!x.roomId && x.want && room(s, x.want) && !clash(s, Object.assign({}, x, { roomId: x.want }))) x.roomId = x.want; });
    return ok("Three rooms added from your venue.");
  }
  function saveRoom(s, r) {
    if (!isApproved(s)) return no("MLH has to approve the event first.");
    const name = String(r.name || "").trim(), tables = Math.round(Number(r.tables)), people = Math.round(Number(r.people));
    if (!name || !(tables > 0) || !(people > 0)) return no("A room needs a name, at least one table and a people limit.");
    const row = { id: r.id || uid(s, "r"), name, tables, people, power: Boolean(r.power), access: Boolean(r.access) };
    return changeRooms(s, () => { const i = s.rooms.findIndex((x) => x.id === row.id); if (i >= 0) s.rooms[i] = row; else s.rooms.push(row); }, name + " saved.");
  }
  /* rooms and seats always match: after seating, a room change seats everyone again or is refused */
  function changeRooms(s, edit, msg) {
    if (!s.tablesPublished) { edit(); s.unplaced = []; return ok(msg); }
    if (s.sets.some((x) => x.status === "done")) return no("Judges are working from these table numbers, so rooms are locked.");
    const keep = clone({ rooms: s.rooms, sessions: s.sessions }); edit(); const r = publishTables(s);
    if (r.ok) return ok(msg + " Teams were seated again and judges got new sets."); Object.assign(s, keep); s.unplaced = []; return no("Not saved. Teams would not fit with that change.");
  }
  function removeRoom(s, id) {
    const r = room(s, id); if (!r) return no("That room is already gone."); if (s.rooms.length === 1 && s.tablesPublished) return no("Teams are seated here. Add another room first.");
    return changeRooms(s, () => { s.rooms = s.rooms.filter((x) => x.id !== id); s.sessions.forEach((x) => { if (x.roomId === id) { x.roomId = ""; x.want = ""; if (s.event.published && x.status === "on") x.status = "moved"; } }); }, r.name + " removed.");
  }
  function useSchedule(s) {
    if (!isApproved(s)) return no("MLH has to approve the event first.");
    if (s.sessions.length) return no("You already have an agenda. Edit it below.");
    s.sessions = SCHEDULE.map((x) => Object.assign({ speaker: "", capacity: 0, status: "on", signups: [], wait: [] }, clone(x), { want: x.roomId, roomId: room(s, x.roomId) ? x.roomId : "" }));
    return ok("One-day schedule added. Change anything you like.");
  }
  function clash(s, x) { return s.sessions.find((y) => y.id !== x.id && y.status !== "canceled" && x.roomId && y.roomId === x.roomId && x.start < y.end && y.start < x.end); }
  function saveSession(s, x) {
    if (!isApproved(s)) return no("MLH has to approve the event first.");
    const title = String(x.title || "").trim(), start = Number(x.start), end = Number(x.end);
    if (!title) return no("Give the session a title.");
    if (!(start >= 0) || !(end >= start)) return no("The end time has to be after the start time.");
    const prev = s.sessions.find((y) => y.id === x.id);
    const row = { id: prev ? prev.id : uid(s, "s"), title, type: x.type || "Logistics", start, end, roomId: x.roomId || "", speaker: String(x.speaker || "").trim(), capacity: Math.max(0, Math.round(Number(x.capacity) || 0)), status: "on", signups: prev ? prev.signups : [], wait: prev ? prev.wait : [] };
    const hit = clash(s, row);
    if (hit) return no(room(s, row.roomId).name + " is taken by " + hit.title + " from " + time(hit.start) + " to " + time(hit.end) + ".");
    if (prev && prev.signups.length && !row.capacity) return no(prev.signups.length + " people have seats. Keep a seat limit, or cancel the session.");
    let bumped = 0; if (row.capacity) while (row.signups.length > row.capacity) { row.wait.unshift(row.signups.pop()); bumped += 1; }
    const moved = prev && s.event.published && (prev.start !== start || prev.end !== end || prev.roomId !== row.roomId);
    if (moved) row.status = "moved"; else if (prev && prev.status === "moved") row.status = "moved";
    if (prev) Object.assign(prev, row); else s.sessions.push(row);
    promote(s, prev || row);
    s.sessions.sort((a, b) => a.start - b.start || a.end - b.end);
    if (moved) log(s, STAFF.organizer, "moved " + title + " to " + time(start) + (row.roomId ? " in " + room(s, row.roomId).name : ""));
    return bumped ? { ok: true, warn: true, msg: title + " saved. " + bumped + " people moved from a seat to the top of the waitlist." } : ok(title + " saved." + (s.event.published ? " Your website shows it now." : ""));
  }
  function cancelSession(s, id) {
    const x = s.sessions.find((y) => y.id === id); if (!x) return no("That session is already gone.");
    if (!s.event.published) { s.sessions = s.sessions.filter((y) => y.id !== id); return ok(x.title + " removed."); }
    x.status = "canceled"; log(s, STAFF.organizer, "canceled " + x.title);
    return ok(x.title + " canceled. Hackers and your website can see it.");
  }
  function restoreSession(s, id) {
    const x = s.sessions.find((y) => y.id === id); if (!x || x.status !== "canceled") return no("That session is not canceled.");
    const hit = clash(s, x); if (hit) return no(hit.title + " is in that room now. Move it first."); x.status = "moved"; log(s, STAFF.organizer, "brought back " + x.title); return ok(x.title + " is back on the agenda.");
  }
  function addChallenge(s, c) {
    if (!isApproved(s)) return no("MLH has to approve the event first.");
    if (s.tablesPublished) return no("Judging is set. New challenges would not get any reviews.");
    const name = String(c.name || "").trim(); if (!name) return no("Name the challenge.");
    if (s.challenges.some((x) => x.name.toLowerCase() === name.toLowerCase())) return no("You already have that challenge.");
    s.challenges.push({ id: c.id && !challenge(s, c.id) ? c.id : uid(s, "c"), name, by: "local", prize: String(c.prize || "").trim() || "To be announced", about: String(c.about || "").trim() });
    return ok(name + " added.");
  }
  function removeChallenge(s, id) {
    const c = challenge(s, id); if (!c) return no("That challenge is already gone.");
    if (c.by === "mlh") return no("MLH manages this one. Ask " + STAFF.hcm + " to change it.");
    if (s.event.published) return no("Hackers can already see this challenge, so it stays.");
    s.challenges = s.challenges.filter((x) => x.id !== id); return ok(c.name + " removed.");
  }
  function publish(s) {
    if (!isApproved(s)) return no("MLH has to approve the event first.");
    if (s.event.published) return no("The event page is already live.");
    if (!s.rooms.length || !s.sessions.length) return no("Add at least one room and an agenda first.");
    s.event.published = true; s.event.submissionsOpen = true;
    s.people.forEach((p) => { if (p.id !== HERO) p.registeredAt = s.clock; });
    log(s, STAFF.organizer, "published the event");
    return ok("The event is live. " + counts(s).registered + " simulated hackers registered.");
  }

  /* ---------- people ---------- */
  function register(s, id, agree) {
    if (!s.event.published) return no("Registration is not open yet.");
    const p = person(s, id);
    if (p.registeredAt !== null) return no("You are already registered.");
    if (!agree || !agree.coc || !agree.share) return no("Tick both required boxes to register.");
    p.registeredAt = s.clock; p.news = Boolean(agree.news); log(s, p.name, "registered");
    return ok("You are registered. An organizer will check you in at the venue.");
  }
  /* The only check-in in the app. An organizer does it at the venue. */
  function checkIn(s, role, id) {
    if (role !== "organizer") return no("An organizer checks people in at the venue.");
    if (s.report.approved) return no("The report is sent, so attendance is final.");
    const p = person(s, id);
    if (!p || p.registeredAt === null) return no("That person is not registered yet.");
    if (p.checkedIn) return no(p.name + " was already checked in at " + time(p.checkedIn.at) + ". The count did not change.");
    p.checkedIn = { at: s.clock, by: STAFF.organizer }; log(s, STAFF.organizer, "checked in " + p.name);
    return ok(p.name + " is checked in.");
  }
  function undoCheckIn(s, role, id) {
    if (role !== "organizer") return no("An organizer manages check-in."); if (s.report.approved) return no("The report is sent, so attendance is final.");
    const p = person(s, id); if (!p || !p.checkedIn) return no("That person is not checked in.");
    if (s.loans.some((l) => l.personId === id && l.status === "out")) return no(p.name + " still has hardware out.");
    p.checkedIn = null; log(s, STAFF.organizer, "removed the check-in for " + p.name); return ok("Check-in removed for " + p.name + ".");
  }
  function simArrivals(s) {
    if (!s.event.published) return no("Publish the event first.");
    s.clock = Math.max(s.clock, t(9, 35));
    s.people.forEach((p) => { if (p.registeredAt !== null && !p.checkedIn && p.id !== HERO && p.name !== "Casey Lin") p.checkedIn = { at: t(9, 2) + (Number(p.id.slice(1)) % 30), by: STAFF.organizer }; });
    log(s, STAFF.organizer, "worked through the morning line"); return ok(counts(s).checkedIn + " hackers checked in. Casey Lin has not arrived.");
  }
  function join(s, pid, sid) {
    const x = s.sessions.find((y) => y.id === sid), p = person(s, pid);
    if (!x || x.status === "canceled" || !x.capacity) return no("You cannot sign up for that session.");
    if (p.registeredAt === null) return no("Register for the event first.");
    if (x.signups.includes(pid) || x.wait.includes(pid)) return no("You already signed up.");
    if (x.signups.length < x.capacity) { x.signups.push(pid); return ok("You have a seat in " + x.title + "."); }
    x.wait.push(pid); return ok(x.title + " is full. You are number " + x.wait.length + " on the waitlist.");
  }
  function promote(s, x) { while (x.capacity && x.signups.length < x.capacity && x.wait.length) x.signups.push(x.wait.shift()); }
  function leave(s, pid, sid) {
    const x = s.sessions.find((y) => y.id === sid); if (!x) return no("That session is gone.");
    x.signups = x.signups.filter((i) => i !== pid); x.wait = x.wait.filter((i) => i !== pid); promote(s, x);
    return ok("You left " + x.title + ".");
  }

  /* ---------- hardware ---------- */
  const gearLeft = (s, gid) => { const g = s.hardware.find((h) => h.id === gid); return g.total - s.loans.filter((l) => l.gearId === gid && l.status === "out").reduce((n, l) => n + l.qty - l.returned, 0); };
  function requestGear(s, pid, gid, qty) {
    const p = person(s, pid), g = s.hardware.find((h) => h.id === gid); qty = Math.round(Number(qty));
    if (!g) return no("Pick an item."); if (!(qty > 0) || qty > g.total) return no("Pick a quantity from 1 to " + g.total + ".");
    if (!p.checkedIn) return no("Hardware opens after an organizer checks you in at the venue.");
    if (s.loans.some((l) => l.personId === pid && l.gearId === gid && l.status === "asked")) return no("You already asked for that.");
    s.loans.push({ id: uid(s, "l"), personId: pid, gearId: gid, qty, returned: 0, status: "asked", at: s.clock, due: t(16) });
    log(s, p.name, "asked for " + qty + " x " + g.name); return ok("Request sent. Pick it up at the hardware table.");
  }
  function handOut(s, role, lid) {
    if (role !== "organizer" && role !== "coach") return no("The hardware table hands out gear.");
    const l = s.loans.find((x) => x.id === lid); if (!l || l.status !== "asked") return no("That request is already handled."); if (!person(s, l.personId).checkedIn) return no(person(s, l.personId).name + " is not checked in.");
    const left = gearLeft(s, l.gearId); if (left < l.qty) return no("Only " + left + " left. This request stays in line.");
    l.status = "out"; l.at = s.clock; log(s, "Hardware table", "handed gear to " + person(s, l.personId).name);
    return ok("Handed out. Due back by " + time(l.due) + ".");
  }
  function giveBack(s, role, lid, n) {
    if (role !== "organizer" && role !== "coach") return no("Return gear at the hardware table.");
    const l = s.loans.find((x) => x.id === lid); n = Math.round(Number(n) || 1);
    if (!l || l.status !== "out") return no("That loan is already closed.");
    if (n < 1 || n > l.qty - l.returned) return no("Only " + (l.qty - l.returned) + " still out.");
    l.returned += n; if (l.returned === l.qty) { l.status = "back"; return ok("All returned. Loan closed."); }
    return ok(l.qty - l.returned + " still out.");
  }

  /* ---------- help and partner codes ---------- */
  function askHelp(s, pid, text) {
    text = String(text || "").trim(); if (!text) return no("Say what you are stuck on.");
    const p = s.projects.find((x) => x.team.includes(pid));
    if (!person(s, pid).checkedIn) return no("Coaches can help once you are checked in at the venue.");
    s.help.push({ id: uid(s, "q"), personId: pid, projectId: p ? p.id : null, text, at: s.clock, status: "open", answer: "" });
    log(s, person(s, pid).name, "asked a coach for help"); return ok("A coach can see your question.");
  }
  function closeHelp(s, id, answer) {
    const h = s.help.find((x) => x.id === id); if (!h || h.status === "closed") return no("That question is already closed.");
    answer = String(answer || "").trim(); if (!answer) return no("Write the next step for the team.");
    h.status = "closed"; h.answer = answer; h.by = STAFF.coach; log(s, STAFF.coach, "helped " + person(s, h.personId).name); return ok("Sent to the team.");
  }
  function sendCode(s, pid, cid) {
    const p = person(s, pid); if (!PARTNERS[cid]) return no("Pick a partner."); if (!p || !p.checkedIn) return no("Codes go to people who are checked in.");
    const had = s.codes.find((c) => c.personId === pid && c.cid === cid);
    if (had) { had.sends += 1; return ok("Sent the same code again. No second code was made."); }
    s.codes.push({ id: uid(s, "k"), personId: pid, cid, code: "SIM-" + cid.slice(2).toUpperCase() + "-" + pid.slice(1), sends: 1, redeemed: false });
    log(s, STAFF.coach, "sent " + p.name + " a " + PARTNERS[cid].tech + " code"); return ok("Code sent to " + p.name + " only.");
  }
  function redeem(s, pid, kid) { const c = s.codes.find((x) => x.id === kid && x.personId === pid); if (!c || c.redeemed) return no("That code is already used."); c.redeemed = true; return ok("Marked as redeemed."); }

  /* ---------- projects ---------- */
  function checks(s, p) {
    const out = [], reg = p.team.filter((id) => person(s, id).registeredAt === null), away = p.team.filter((id) => person(s, id).registeredAt !== null && !person(s, id).checkedIn);
    if (reg.length) out.push(reg.map((id) => person(s, id).name).join(", ") + " is not registered");
    if (away.length) out.push(away.map((id) => person(s, id).name).join(", ") + " is not checked in");
    if (!p.repo) out.push("No code link"); if (!p.demo) out.push("No demo link");
    if (!tracksOf(s, p).length) out.push("No challenge picked");
    tracksOf(s, p).forEach((c) => { if (challenge(s, c).by === "mlh" && !(p.proof[c] || "").trim()) out.push("No note on how it uses " + PARTNERS[c].tech); });
    return out;
  }
  /* a plain word match on the stack. It suggests, it never enters a team or ranks anyone. */
  const fits = (p, cid) => Boolean(PARTNERS[cid]) && p.stack.some((x) => x.toLowerCase().includes(PARTNERS[cid].tech.toLowerCase().split(" ")[0]));
  function toggleTrack(s, pid, cid) {
    const p = s.projects.find((x) => x.team.includes(pid)), c = challenge(s, cid); if (!p || !c) return no("That challenge is gone.");
    if (p.status !== "fix" && !(p.status === "draft" && s.event.submissionsOpen)) return no(p.status === "draft" ? "Submissions are closed." : "You already submitted, so your challenges are locked.");
    if (p.tracks.includes(cid)) { p.tracks = p.tracks.filter((x) => x !== cid); return ok(p.name + " is no longer entered in " + c.name + "."); }
    p.tracks.push(cid); return ok(p.name + " is entered in " + c.name + "." + (c.by === "mlh" && !(p.proof[cid] || "").trim() ? " Add how you use " + PARTNERS[cid].tech + " on your Project page before you submit." : ""));
  }
  const url = (v) => /^https?:\/\/[^\s]+$/i.test(v);
  function saveProject(s, pid, d) {
    const p = s.projects.find((x) => x.team.includes(pid)); if (!p) return no("You are not on a team yet.");
    if (p.status === "accepted") return no("Organizers accepted this project, so it is locked.");
    if (!s.event.submissionsOpen && p.status !== "fix") return no("Submissions are closed.");
    const repo = String(d.repo || "").trim(), demo = String(d.demo || "").trim();
    if (!String(d.name || "").trim()) return no("Give the project a name.");
    if ((repo && !url(repo)) || (demo && !url(demo))) return no("Links need to start with https://");
    p.name = String(d.name).trim(); p.pitch = String(d.pitch || "").trim(); p.repo = repo; p.demo = demo;
    p.stack = String(d.stack || "").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 8);
    p.tracks = (d.tracks || []).filter((c) => challenge(s, c)); p.proof = Object.assign({}, p.proof, d.proof || {});
    return ok("Draft saved. It is not submitted yet.");
  }
  function submitProject(s, pid) {
    const p = s.projects.find((x) => x.team.includes(pid)); if (!p) return no("You are not on a team yet.");
    if (p.status !== "draft" && p.status !== "fix") return no("This project is already submitted. Receipt " + p.receipt + ".");
    if (!s.event.submissionsOpen && p.status !== "fix") return no("Submissions are closed.");
    const bad = checks(s, p); if (bad.length) return no("Fix this first: " + bad.join("; ") + ".");
    p.status = "submitted"; p.receipt = p.receipt || "SIM-" + p.id.toUpperCase(); p.note = ""; log(s, person(s, pid).name, "submitted " + p.name);
    return ok("Submitted. Your receipt is " + p.receipt + ".");
  }
  function simSubmissions(s) {
    if (!s.people.some((p) => p.checkedIn)) return no("Hackers have to be checked in first.");
    s.clock = Math.max(s.clock, t(14, 55));
    s.projects.forEach((p) => { if (p.status === "draft" && p.id !== HERO_PROJECT && p.id !== "p13") { p.status = "submitted"; p.receipt = "SIM-" + p.id.toUpperCase(); } });
    log(s, "Simulation", "submitted the other teams' projects"); return ok(counts(s).projects + " projects are in. Map of Maybe is still a draft.");
  }
  function accept(s, id) {
    const p = project(s, id); if (!p || p.status !== "submitted") return no("Only submitted projects can be accepted.");
    const bad = checks(s, p); if (bad.length) return no(p.name + ": " + bad.join("; ") + ".");
    if (s.tablesPublished) {
      if (s.judging.closed || s.awards.c_overall || s.event.announced) return no("Judging is over, so no new teams can be added.");
      const spot = lateTable(s, p); if (!spot) return no("No free table fits " + p.name + ". Judges are already out, so this team cannot be seated.");
      p.room = spot.room; p.table = spot.table; p.status = "accepted"; log(s, STAFF.organizer, "added " + p.name + " at table " + p.table); return ok(p.name + " is at table " + p.table + ". Send a judge, because nobody has seen it yet.");
    }
    p.status = "accepted"; return ok(p.name + " is ready for judging.");
  }
  function acceptReady(s) {
    let n = 0; s.projects.forEach((p) => { if (p.status === "submitted" && !checks(s, p).length && accept(s, p.id).ok) n += 1; });
    const left = s.projects.filter((p) => p.status === "submitted" || p.status === "fix").length;
    if (n) log(s, STAFF.organizer, "accepted " + n + " projects");
    return n ? ok(n + " accepted." + (left ? " " + left + " still need attention." : "")) : no(left ? left + " projects still need attention." : "Nothing new to accept.");
  }
  function askFix(s, id, text) {
    const p = project(s, id); if (!p || p.status !== "submitted") return no("That project is not waiting on you.");
    p.status = "fix"; p.note = String(text || "").trim() || checks(s, p).join("; "); log(s, STAFF.organizer, "asked " + p.name + " for a fix"); return ok(p.name + " can edit and send it again, even after the deadline.");
  }
  function simFix(s, id) { const p = project(s, id); if (!p || p.status !== "fix") return no("That team has nothing to fix."); if (!p.demo) p.demo = "https://example.com/" + p.id + "/demo"; if (!p.repo) p.repo = "https://example.com/" + p.id; p.status = "submitted"; p.note = ""; return ok(p.name + " sent the fix."); }
  function reject(s, id, reason) { const p = project(s, id); reason = String(reason || "").trim(); if (!p || p.status === "accepted" || p.status === "draft") return no("That project cannot be marked not eligible."); if (!reason) return no("Give a reason the team can read."); p.status = "ineligible"; p.note = reason; return ok(p.name + " will not be judged."); }
  function unreject(s, id) { const p = project(s, id); if (!p || p.status !== "ineligible") return no("That project is not marked."); p.status = "submitted"; p.note = ""; return ok(p.name + " is back in review."); }
  function setSubmissions(s, open) { if (s.tablesPublished && open) return no("Judging has started."); s.event.submissionsOpen = open; return ok(open ? "Submissions are open." : "Submissions are closed."); }

  /* ---------- tables ---------- */
  function planTables(s) {
    const list = s.projects.filter((p) => p.status === "accepted");
    const rooms = s.rooms.map((r) => ({ r, used: 0, people: 0 })).sort((a, b) => b.r.tables - a.r.tables);
    const main = (p) => { const tr = tracksOf(s, p); return tr.find((c) => c !== "c_overall") || tr[0] || ""; };
    const order = list.slice().sort((a, b) => (b.access - a.access) || (b.power - a.power) || main(a).localeCompare(main(b)) || b.team.length - a.team.length || a.id.localeCompare(b.id));
    const seats = {}, unplaced = [], byId = {}; list.forEach((p) => { byId[p.id] = p; }); rooms.forEach((x) => { x.ids = []; });
    const suits = (p, x) => (!p.power || x.r.power) && (!p.access || x.r.access), size = (x) => x.ids.reduce((a, i) => a + byId[i].team.length, 0);
    const fitsIn = (p, x) => x.ids.length < x.r.tables && size(x) + p.team.length <= x.r.people;
    /* if every suitable room is full, try moving a team that could sit somewhere else */
    const place = (p, tried) => {
      const open = rooms.filter((x) => suits(p, x) && !tried.includes(x)); const free = open.find((x) => fitsIn(p, x)); if (free) { free.ids.push(p.id); return true; }
      return open.some((x) => x.ids.slice().some((i) => { x.ids = x.ids.filter((k) => k !== i); if (fitsIn(p, x) && place(byId[i], tried.concat(x))) { x.ids.push(p.id); return true; } x.ids.push(i); return false; }));
    };
    order.forEach((p) => { if (!place(p, [])) unplaced.push({ id: p.id, why: !rooms.some((x) => suits(p, x)) ? (p.access && p.power ? "needs a step-free room with power" : p.access ? "needs a step-free room" : "needs power") : "no suitable room has space" }); });
    rooms.forEach((x) => { x.ids.sort((a, b) => order.indexOf(byId[a]) - order.indexOf(byId[b])).forEach((i, k) => { seats[i] = { room: x.r.id, n: k + 1 }; }); x.used = x.ids.length; x.people = size(x); });
    let base = 0; const start = {}; rooms.forEach((x) => { start[x.r.id] = base; base += x.r.tables; });
    Object.keys(seats).forEach((id) => { seats[id].table = start[seats[id].room] + seats[id].n; });
    return { seats, unplaced, rooms: rooms.map((x) => ({ id: x.r.id, name: x.r.name, used: x.used, tables: x.r.tables, people: x.people, limit: x.r.people })) };
  }
  function lateTable(s, p) {
    let base = 0; for (const r of s.rooms.slice().sort((a, b) => b.tables - a.tables)) {
      const here = s.projects.filter((x) => x.room === r.id && x.table), ppl = here.reduce((a, x) => a + x.team.length, 0);
      if ((!p.power || r.power) && (!p.access || r.access) && ppl + p.team.length <= r.people) for (let i = 1; i <= r.tables; i += 1) if (!here.some((x) => x.table === base + i)) return { room: r.id, table: base + i };
      base += r.tables;
    } return null;
  }
  /* MLH's formula, and never fewer judges than visits per team, because a judge does not see a team twice */
  const judgesNeeded = (projects, n, per, window) => (projects && window > 0 ? Math.max(n, Math.ceil((projects * n * per) / window)) : 0);
  const judgeStart = (s) => { const x = s.sessions.find((y) => y.type === "Judging" && y.status !== "canceled"); return x ? x.start : t(15, 15); };
  const accepted = (s) => s.projects.filter((p) => p.status === "accepted" && p.table).sort((a, b) => a.table - b.table);
  const seenBy = (s, jid) => new Set(s.sets.filter((x) => x.judgeId === jid).reduce((a, x) => a.concat(x.tables), []));

  /* MLH dispatch: a judge takes a set of tables, returns with a top 3, then gets a new set that never repeats a table.
     Least-visited tables go first, so nobody is left with one look while others have four. */
  function nextSet(s, jid, skip) {
    const j = judge(s, jid), seen = seenBy(s, jid), all = accepted(s);
    const total = (p) => visits(s, p.id) + inHand(s, p.id);
    const can = all.filter((p) => !seen.has(p.id) && !j.conflicts.includes(p.id) && p.id !== skip);
    if (!can.some((p) => total(p) < s.judging.target)) return [];
    const last = s.sets.filter((x) => x.judgeId === jid).slice(-1)[0], at = last && last.tables.length ? project(s, last.tables[last.tables.length - 1]).table : 0;
    const size = all.length;
    const pickd = can.slice().sort((a, b) => total(a) - total(b) || inHand(s, a.id) - inHand(s, b.id) || ((a.table - at - 1 + size * 2) % size) - ((b.table - at - 1 + size * 2) % size)).slice(0, s.judging.size);
    if (pickd.length < 2 && all.length > 1) return []; /* one team alone cannot be ranked */
    return pickd.sort((a, b) => a.table - b.table).map((p) => p.id);
  }
  function dispatch(s, jid, quiet) {
    const j = judge(s, jid); if (!s.tablesPublished) return no("Seat the teams first."); if (!j || !j.on) return no("That judge is not judging today.");
    if (s.judging.closed || s.awards.c_overall || s.event.announced) return no("Judging is closed.");
    if (s.sets.some((x) => x.judgeId === jid && x.status === "out")) return no(j.name + " still has a set out.");
    const ids = nextSet(s, jid); if (!ids.length) return no("No set for " + j.name + ". The tables they have not seen are covered.");
    s.sets.push({ id: uid(s, "set"), judgeId: jid, tables: ids, at: s.clock, status: "out", scores: {}, notes: {}, top: [] });
    if (!quiet) log(s, STAFF.organizer, "sent " + j.name + " to tables " + ids.map((i) => project(s, i).table).join(", "));
    return ok(j.name + ": tables " + ids.map((i) => project(s, i).table).join(", ") + ".");
  }
  /* a category judge has to be here today and know none of the teams that entered */
  const entrants = (s, cid) => s.projects.filter((p) => p.status === "accepted" && p.tracks.includes(cid));
  const canJudgeCat = (s, cid, j) => Boolean(j) && j.on && !entrants(s, cid).some((p) => j.conflicts.includes(p.id));
  function keepCatJudge(s, c) {
    if (c.by !== "local" || c.id === "c_overall" || s.catPicks[c.id]) return;
    if (c.judgeId && canJudgeCat(s, c.id, judge(s, c.judgeId))) return; const j = s.judges.find((x) => canJudgeCat(s, c.id, x)); c.judgeId = j ? j.id : null;
  }
  function publishTables(s) {
    if (!s.projects.some((p) => p.status === "accepted")) return no("Accept at least one project first.");
    if (!s.rooms.length) return no("Add a room first.");
    if (s.sets.some((x) => x.status === "done")) return no("Judges have already turned in results, so tables stay where they are.");
    if (!s.judges.some((j) => j.on)) return no("Put at least one judge on the list.");
    const plan = planTables(s);
    if (plan.unplaced.length) { s.unplaced = plan.unplaced; return no(plan.unplaced.length + " team" + (plan.unplaced.length > 1 ? "s do" : " does") + " not fit. Add a room or raise a limit."); }
    s.projects.forEach((p) => { const x = plan.seats[p.id]; p.room = x ? x.room : null; p.table = x ? x.table : null; });
    s.sets = []; s.unplaced = []; s.tablesPublished = true; s.event.submissionsOpen = false; s.clock = Math.max(s.clock, judgeStart(s));
    s.catPicks = {}; s.challenges.forEach((c) => keepCatJudge(s, c));
    s.judges.filter((j) => j.on).forEach((j) => dispatch(s, j.id, true));
    log(s, STAFF.organizer, "seated teams and sent judges out");
    return ok("Teams are seated and every judge has a first set. Submissions are closed.");
  }
  function setJudging(s, d) {
    if (s.sets.some((x) => x.status === "done")) return no("Judges have already turned in results, so the plan is locked.");
    const n = Math.round(Number(d.target)), k = Math.round(Number(d.size)), m = Math.round(Number(d.minutes)), w = Math.round(Number(d.window));
    if (!(n >= 1 && n <= 5) || !(k >= 3 && k <= 10) || !(m >= 2 && m <= 15) || !(w >= 10 && w <= 240)) return no("Use 1 to 5 judges per team, 3 to 10 tables per set, 2 to 15 minutes each, and a 10 to 240 minute window.");
    s.judging = { target: n, size: k, minutes: m, window: w, closed: null };
    return ok(s.tablesPublished ? "Plan saved. Seat teams again to use it." : "Judging plan saved.");
  }
  function toggleJudge(s, id) {
    const j = judge(s, id); if (!j) return no("That judge is not on the list.");
    if (j.on) { /* leaving: an unfinished set goes back to the pool, finished sets keep counting */ s.sets = s.sets.filter((x) => !(x.judgeId === id && x.status === "out")); j.on = false; s.challenges.forEach((c) => keepCatJudge(s, c)); return ok(j.name + " is off the list." + (s.tablesPublished ? " Their unfinished tables went back to the pool." : "")); }
    j.on = true; if (s.tablesPublished) { dispatch(s, id, true); s.challenges.forEach((c) => keepCatJudge(s, c)); } return ok(j.name + " is judging.");
  }
  function setCatJudge(s, cid, jid) { const c = challenge(s, cid), j = judge(s, jid); if (!c || c.by === "mlh" || c.id === "c_overall") return no("That challenge does not use a category judge."); if (!j || !j.on) return no("Pick a judge who is here today."); if (s.awards[cid]) return no("The winner is already picked."); if (!canJudgeCat(s, cid, j)) return no(j.name + " knows a team in this category. Pick someone else."); c.judgeId = jid; delete s.catPicks[cid]; return ok(j.name + " will see every entry for " + c.name + "."); }

  /* ---------- scoring ---------- */
  function scoreTable(s, setId, pid, d) {
    const x = s.sets.find((y) => y.id === setId); if (!x || x.status !== "out" || !x.tables.includes(pid)) return no("That table is not in your current set.");
    const sc = {}; for (const c of CRITERIA) { const v = Number(d.scores && d.scores[c.id]); if (!(v >= 1 && v <= 5)) return no("Score " + c.label.toLowerCase() + " from 1 to 5."); sc[c.id] = v; }
    x.scores[pid] = sc; x.notes[pid] = String(d.note || "").trim();
    return ok("Saved " + project(s, pid).name + ". These scores are only for you.");
  }
  const total = (sc) => (sc ? CRITERIA.reduce((a, c) => a + sc[c.id], 0) : null);
  /* last place in a set never scores, so a short set cannot hand out free points */
  const wantTop = (s, x) => Math.min(3, accepted(s).length > x.tables.length ? x.tables.length - 1 : x.tables.length);
  const suggest = (x) => x.tables.filter((id) => x.scores[id]).sort((a, b) => total(x.scores[b]) - total(x.scores[a])).slice(0, 3);
  function turnIn(s, setId, top) {
    const x = s.sets.find((y) => y.id === setId); if (!x || x.status !== "out") return no("That set is already turned in.");
    if (s.judging.closed || s.awards.c_overall || s.event.announced) return no("Judging is closed, so this set cannot count anymore.");
    const want = wantTop(s, x), t3 = (top || []).filter(Boolean);
    if (t3.length !== want || new Set(t3).size !== want || t3.some((i) => !x.tables.includes(i))) return no("Pick " + want + " different team" + (want > 1 ? "s" : "") + " from this set.");
    x.top = t3; x.status = "done"; x.doneAt = s.clock; const j = judge(s, x.judgeId); log(s, j.name, "turned in a set");
    const nx = dispatch(s, x.judgeId, true);
    return ok("Set turned in. " + (nx.ok ? "Next: " + nx.msg.split(": ")[1] : "That was your last one. Thank you."));
  }
  function dropTable(s, setId, pid, why) {
    const x = s.sets.find((y) => y.id === setId); if (!x || x.status !== "out" || !x.tables.includes(pid)) return no("That table is not in your current set.");
    const j = judge(s, x.judgeId), p = project(s, pid); if (why === "conflict" && !j.conflicts.includes(pid)) j.conflicts.push(pid);
    x.tables = x.tables.filter((i) => i !== pid); delete x.scores[pid]; delete x.notes[pid];
    /* fill the gap with another table so the set stays a fair comparison */
    const extra = nextSet(s, j.id, pid).map((i) => project(s, i)).sort((a, b) => visits(s, a.id) + inHand(s, a.id) - visits(s, b.id) - inHand(s, b.id))[0];
    if (extra) { x.tables.push(extra.id); x.tables.sort((a, b) => project(s, a).table - project(s, b).table); }
    if (x.tables.length < 2 && accepted(s).length > 1) s.sets = s.sets.filter((y) => y !== x);
    if (why === "conflict") s.challenges.forEach((c) => { if (c.judgeId === j.id && p.tracks.includes(c.id)) { delete s.catPicks[c.id]; keepCatJudge(s, c); } });
    log(s, j.name, why === "conflict" ? "stepped back from " + p.name : "could not find " + p.name);
    return ok(why === "conflict" ? "Removed. Another judge will see " + p.name + "." + (extra ? " Table " + extra.table + " took its place." : "") : p.name + " goes back to the pool for another visit. It does not count as a zero." + (extra ? " Table " + extra.table + " took its place." : ""));
  }
  function catPick(s, cid, jid, top) {
    const c = challenge(s, cid); if (!c || c.judgeId !== jid) return no("Another judge has this category."); if (s.awards[cid]) return no("The winner is already picked."); if (!canJudgeCat(s, cid, judge(s, jid))) return no("You know a team in this category, so another judge has to rank it.");
    const entries = accepted(s).filter((p) => p.tracks.includes(cid)).map((p) => p.id), want = Math.min(3, entries.length), t3 = (top || []).filter(Boolean);
    if (t3.length !== want || new Set(t3).size !== want || t3.some((i) => !entries.includes(i))) return no("Pick " + want + " different team" + (want > 1 ? "s" : "") + ".");
    s.catPicks[cid] = { judgeId: jid, top: t3 }; return ok("Top " + want + " for " + c.name + " sent to the organizers.");
  }
  const hash = (x) => { let h = 7; for (let i = 0; i < x.length; i += 1) h = (h * 31 + x.charCodeAt(i)) % 9973; return h; };
  const taste = (p, k) => Math.max(1, Math.min(5, (QUALITY[p] || 3) + (hash(p + k) % 3) - 1));
  function simJudges(s, keep) {
    if (!s.tablesPublished) return no("Seat the teams first."); let n = 0;
    for (let g = 0; g < 80; g += 1) {
      const x = s.sets.find((y) => y.status === "out" && y.judgeId !== keep); if (!x) break;
      x.tables.forEach((id) => { if (!x.scores[id]) { x.scores[id] = {}; CRITERIA.forEach((c) => { x.scores[id][c.id] = taste(id, x.judgeId + c.id); }); } });
      turnIn(s, x.id, x.tables.slice().sort((a, b) => total(x.scores[b]) - total(x.scores[a]) || hash(a + x.judgeId) - hash(b + x.judgeId)).slice(0, wantTop(s, x))); n += 1;
    }
    s.challenges.filter((c) => c.judgeId && c.judgeId !== keep && !s.catPicks[c.id]).forEach((c) => { const e = accepted(s).filter((p) => p.tracks.includes(c.id)).map((p) => p.id).sort((a, b) => taste(b, c.id) - taste(a, c.id) || a.localeCompare(b)); if (e.length) s.catPicks[c.id] = { judgeId: c.judgeId, top: e.slice(0, 3) }; });
    s.clock = Math.max(s.clock, t(16, 5)); return n ? ok(n + " simulated sets turned in.") : no("No other judge has a set out.");
  }
  function closeJudging(s, reason) {
    reason = String(reason || "").trim(); const low = accepted(s).filter((p) => visits(s, p.id) === 0);
    if (s.judging.closed) return no("Judging is already closed."); if (low.length) return no(low.map((p) => p.name).join(", ") + (low.length > 1 ? " have" : " has") + " not been seen by anyone. Send a judge first.");
    if (reason.length < 10) return no("Write a short reason, so the decision is on record.");
    s.sets = s.sets.filter((x) => x.status === "done"); s.judging.closed = { reason, at: s.clock }; log(s, STAFF.organizer, "closed judging early"); return ok("Judging closed. Points are averaged per visit, so teams with fewer visits are still compared fairly.");
  }

  /* Overall: 3, 2, 1 points per set, divided by visits. Side categories: one judge ranks every entry. MLH prizes: the coach decides. */
  function results(s, cid) {
    const c = challenge(s, cid), list = accepted(s).filter((p) => p.tracks.includes(cid)), done = s.sets.filter((x) => x.status === "done");
    const rows = list.map((p) => {
      const mine = done.filter((x) => x.tables.includes(p.id)), pts = mine.reduce((a, x) => a + (x.top.indexOf(p.id) >= 0 ? 3 - x.top.indexOf(p.id) : 0), 0);
      return { id: p.id, name: p.name, table: p.table, visits: mine.length, pts, firsts: mine.filter((x) => x.top[0] === p.id).length, norm: mine.length ? pts / mine.length : null, notes: mine.filter((x) => x.notes[p.id]).map((x) => ({ by: judge(s, x.judgeId).name, note: x.notes[p.id] })) };
    });
    if (cid === "c_overall") {
      rows.sort((a, b) => (b.norm === null ? -1 : b.norm) - (a.norm === null ? -1 : a.norm) || b.firsts - a.firsts || a.table - b.table);
      const short = rows.filter((r) => r.visits < s.judging.target).length, out = s.sets.filter((x) => x.status === "out").length, ready = s.tablesPublished && rows.length > 0 && ((!short && !out) || Boolean(s.judging.closed));
      const top = rows.length ? rows[0].norm : null, lead = top === null ? [] : rows.filter((r) => r.norm !== null && Math.abs(r.norm - top) < 1e-9).map((r) => r.id);
      return { kind: "expo", rows, short, leaders: lead, tie: lead.length > 1, ready, wait: ready ? "" : !short ? out + " judge" + (out === 1 ? " is" : "s are") + " still out" : short + " team" + (short === 1 ? "" : "s") + " still need" + (short === 1 ? "s" : "") + " more visits" };
    }
    if (c.by === "mlh") return { kind: "mlh", rows, short: 0, leaders: [], tie: false, ready: s.tablesPublished, wait: "Judging has not started" };
    const cp = s.catPicks[cid], place = (id) => (cp && cp.top.indexOf(id) >= 0 ? cp.top.indexOf(id) : 9);
    rows.forEach((r) => { r.place = cp && place(r.id) < 9 ? place(r.id) + 1 : null; }); rows.sort((a, b) => place(a.id) - place(b.id) || a.table - b.table);
    const who = c.judgeId && judge(s, c.judgeId) ? judge(s, c.judgeId).name : null;
    return { kind: "category", rows, short: 0, leaders: cp ? [cp.top[0]] : [], tie: false, ready: s.tablesPublished && (Boolean(cp) || !rows.length), wait: who ? who + " has not sent a top 3 yet" : "This category needs a judge" };
  }
  function pick(s, role, cid, pid, d) {
    const c = challenge(s, cid); if (!c) return no("That challenge is gone."); if (s.event.announced) return no("Winners are already public.");
    if (c.by === "mlh" && role !== "coach") return no(STAFF.coach + " picks MLH prizes."); if (c.by !== "mlh" && role !== "organizer") return no("Organizers pick this one.");
    const r = results(s, cid), reason = String((d && d.reason) || "").trim();
    if (!r.ready) return no(r.wait + ".");
    if (!pid) { if (r.rows.length && reason.length < 10) return no("Write why nobody wins this one."); s.awards[cid] = { projectId: null, reason: reason || "No entries", by: role }; return ok(c.name + " has no winner."); }
    if (!r.rows.some((x) => x.id === pid)) return no("That project did not enter this challenge.");
    if (!d || !(Number(d.checks) >= CODE_CHECKS.length)) return no("Finish the code check first. A concern is not an automatic no, so talk to the team if something looks off.");
    if (reason.length < 10 && (c.by === "mlh" || r.tie || !r.leaders.includes(pid))) return no(c.by === "mlh" ? "Write how the project uses " + PARTNERS[cid].tech + "." : r.tie && r.leaders.includes(pid) ? "It is a tie. Write why this team was chosen." : "This project is not in first place. Write why it wins.");
    s.awards[cid] = { projectId: pid, reason, by: role }; log(s, role === "coach" ? STAFF.coach : STAFF.organizer, "picked " + project(s, pid).name + " for " + c.name);
    const also = s.challenges.filter((x) => x.id !== cid && s.awards[x.id] && s.awards[x.id].projectId === pid).map((x) => x.name);
    return { ok: true, warn: also.length > 0, msg: project(s, pid).name + " wins " + c.name + ". It is still private." + (also.length ? " They also won " + also.join(" and ") + ". Check that is what you want." : "") };
  }
  function clearAward(s, cid) { if (s.event.announced) return no("Winners are already public."); delete s.awards[cid]; return ok("Pick again."); }
  function announce(s) {
    if (s.event.announced) return no("Winners are already public.");
    const empty = s.challenges.filter((c) => !s.awards[c.id] && !results(s, c.id).rows.length);
    const open = s.challenges.filter((c) => !s.awards[c.id] && !empty.includes(c));
    empty.forEach((c) => { if (!open.length) s.awards[c.id] = { projectId: null, reason: "No entries", by: "organizer" }; });
    if (open.length) return no("Still to decide: " + open.map((c) => c.name + (c.by === "mlh" ? " (" + STAFF.coach + ")" : "")).join(", ") + ".");
    s.event.announced = true; s.clock = Math.max(s.clock, t(16, 45)); log(s, STAFF.organizer, "announced the winners"); return ok("Winners are public on the event page, the hacker view and your website.");
  }

  /* ---------- wrap up ---------- */
  function sendFeedback(s, pid, rating, text) { rating = Number(rating); if (!(rating >= 1 && rating <= 5)) return no("Pick a rating from 1 to 5."); s.feedback = s.feedback.filter((f) => f.personId !== pid); s.feedback.push({ personId: pid, rating, text: String(text || "").trim() }); return ok("Thanks. Organizers see ratings without names."); }
  function openItems(s) {
    const out = []; const g = counts(s).gearOut; if (g) out.push(g + " hardware item" + (g > 1 ? "s" : "") + " still out"); const h = counts(s).helpOpen; if (h) out.push(h + " help question" + (h > 1 ? "s" : "") + " open");
    const a = s.loans.filter((l) => l.status === "asked").length; if (a) out.push(a + " hardware request" + (a > 1 ? "s" : "") + " never picked up"); if (!s.event.announced) out.push("Winners are not public yet"); return out;
  }
  function approveReport(s, role, notes) { if (role !== "coach") return no("The coach sends the report."); if (!s.event.announced) return no("Announce the winners first."); notes = String(notes || "").trim(); if (!notes) return no("Add a short note for " + STAFF.hcm + "."); s.report = { notes, approved: true, at: s.clock, counts: counts(s), open: openItems(s), closed: s.judging.closed }; log(s, STAFF.coach, "sent the event report"); return ok("Report sent to " + STAFF.hcm + "."); }

  /* ---------- public API: no names, emails or notes ---------- */
  function api(s) {
    const d = s.app.data, pub = s.event.published, iso = (m) => d.date + "T" + hhmm(m) + ":00-05:00";
    return {
      event: pub ? { slug: s.event.slug, name: d.name, description: d.description, starts_at: d.date + "T" + d.start + ":00-05:00", ends_at: d.date + "T" + d.end + ":00-05:00", format: d.format, venue: d.venueName, phase: PHASES[phase(s)], registered: counts(s).registered, simulated: true } : { error: "not_published" },
      agenda: pub ? { event: s.event.slug, sessions: s.sessions.map((x) => ({ id: x.id, title: x.title, type: x.type, starts_at: iso(x.start), ends_at: iso(x.end), room: x.roomId && room(s, x.roomId) ? room(s, x.roomId).name : null, speaker: x.speaker || null, seats_left: x.capacity ? Math.max(0, x.capacity - x.signups.length) : null, status: x.status === "on" ? "scheduled" : x.status })) } : { error: "not_published" },
      challenges: pub ? { event: s.event.slug, challenges: s.challenges.map((c) => ({ id: c.id, name: c.name, about: c.about, prize: c.prize, managed_by: c.by === "mlh" ? "MLH" : "organizer" })) } : { error: "not_published" },
      projects: s.event.announced ? { event: s.event.slug, projects: s.projects.filter((p) => p.status === "accepted").map((p) => ({ id: p.id, name: p.name, pitch: p.pitch, stack: p.stack, demo: p.demo, challenges: tracksOf(s, p).map((c) => challenge(s, c).name) })) } : { error: "private_until_winners_are_announced" },
      winners: s.event.announced ? { event: s.event.slug, winners: s.challenges.map((c) => ({ challenge: c.name, project: s.awards[c.id].projectId ? project(s, s.awards[c.id].projectId).name : null })) } : { error: "private_until_winners_are_announced" },
    };
  }

  /* ---------- Ducky: answers from the record, never acts ---------- */
  /* ---------- who sees what: one matrix the app, the docs and the tests share ---------- */
  // e = edit, r = read only, - = no access. Pages are the ones in this preview, named after the MLH pages they stand for.
  const ACCESS_ROLES = ["visitor", "hacker", "organizer", "hcm", "coach", "judge", "staff"];
  const ACCESS = [
    ["Public event page", "r", "r", "e", "r", "r", "r", "r", "Organizers edit it through Setup. Anyone signed in can read it once it is published."],
    ["Event application", "-", "-", "e", "e", "-", "-", "r", "The organizer fills it in. The HCM asks for changes and approves. Stage, HCM and permalink are read only for the organizer."],
    ["Setup: rooms, agenda, local challenges", "-", "-", "e", "r", "r", "-", "r", "MLH partner challenges are locked for organizers: managed by MLH."],
    ["Agenda and seats", "r", "e", "e", "r", "r", "r", "r", "Hackers save seats. Organizers move and cancel sessions."],
    ["Check-in desk", "-", "r", "e", "r", "r", "-", "r", "Only OrganizerHQ check-ins count toward reimbursement. Hackers see their own status only."],
    ["Project and submission", "-", "e", "e", "-", "r", "r", "r", "The team edits until the organizer accepts it. Judges read accepted projects only."],
    ["Tables and rooms", "-", "r", "e", "r", "r", "r", "r", "Hackers see their own table once tables are published."],
    ["Judging visits and scores", "-", "-", "e", "r", "e", "e", "r", "Judges score their own sets. The coach judges MLH partner prizes. Organizers dispatch sets."],
    ["Winners", "r", "r", "e", "r", "e", "-", "r", "Marked, checked, then made public. Going public shows all submissions."],
    ["Hardware lab", "-", "e", "e", "-", "e", "-", "r", "Hackers ask. The coach or a volunteer hands out and takes back."],
    ["Partner codes", "-", "r", "-", "-", "e", "-", "r", "Hackers see codes sent to them. Codes never appear in chat."],
    ["Wrap-up report", "-", "-", "r", "e", "e", "-", "r", "The coach writes it, the HCM approves, the organizer reads the result."],
    ["Partner tech", "-", "-", "r", "-", "e", "-", "e", "Try each partner feature. Live calls need the server keys and the event API token; otherwise the simulation answers."],
    ["Season and all events", "-", "-", "-", "r", "-", "-", "e", "MLH staff only."],
  ];
  function access(page, role) { const row = ACCESS.find((x) => x[0] === page), i = ACCESS_ROLES.indexOf(role); return row && i >= 0 ? row[i + 1] : "-"; }

  /* ---------- Ducky: suggested questions for each person. The answers come from the live record ---------- */
  const QUESTIONS = {
    visitor: ["What is this event?", "How do I register?", "Is registering the same as checking in?", "What can I win?", "Who can see my data?"],
    hacker: ["Where is my table?", "What is missing from my project?", "What do I have to return?", "What is next?", "Which challenges did I enter?"],
    organizer: ["What is blocking us?", "How many judges do we need?", "Which room is full?", "Why do the counts differ?", "What hardware is out?"],
    hcm: ["What is blocking them?", "How many are checked in?", "What can I edit?", "How is judging going?"],
    coach: ["What is blocking us?", "What hardware is out?", "How do partner prizes work?", "What do I write in the report?"],
    judge: ["How does scoring work?", "How is judging going?", "What is next?", "Can I see other judges' scores?"],
    staff: ["Where is this event?", "Why do the counts differ?", "Who can edit what?", "What is still missing?"],
  };
  function askMore(s, role, x) {
    const c = counts(s), d = s.app.data;
    if (/password|email|phone|address|\bcode\b/.test(x)) return null;
    if (/count|differ|number/.test(x)) return "Every count here comes from one list of people. Registered means they said yes. Checked in means an organizer checked them in on the check-in desk, and only those count toward reimbursement. Right now: " + c.registered + " registered, " + c.checkedIn + " checked in.";
    if (/who can|edit what|data|my data/.test(x)) return role === "visitor" ? "Organizers see what you give when you register, and only for their event. MLH sees what MLH needs for the season. Other hackers see your name on a team and nothing else." : "Open the page called Who sees what (MLH staff) or the docs: each page says who can edit, who can read and who has no access.";
    if (role === "visitor") {
      if (/same|check/.test(x)) return "No. Signing in, registering and being checked in are three steps. Only an organizer can check you in, at the venue.";
      if (/register|sign/.test(x)) return s.event.published ? (s.event.closed ? "Registration is closed." : "Press Register on the event page. Signing in is not registering, and registering is not being checked in.") : "Registration opens when the organizer publishes the event. It is not public yet.";
      if (/win|prize|challenge/.test(x)) return s.challenges.length ? s.challenges.map((k) => k.name + (k.by === "local" ? "" : " (MLH partner)") + ": " + k.prize).join(". ") + "." : "The prizes appear when the organizer publishes the event.";
      return (d.name || "This event") + " is a " + String(d.type || "hackathon").split(" (")[0].toLowerCase() + (d.format ? " (" + d.format.toLowerCase() + ")" : "") + (d.venueName ? " at " + d.venueName : "") + ". " + (s.event.published ? "It is published, so you can register." : "It is not public yet.");
    }
    if (role === "staff") {
      if (/where|stage|status/.test(x)) return "The application is " + s.app.status + (s.app.hcm ? ", handled by " + s.app.hcm : ", with no HCM assigned yet") + ". " + (s.event.published ? "The event is published." : "The event is not published.") + (s.report.approved ? " The report is approved." : "");
      if (/missing|left|block/.test(x)) { const b = blockers(s); return b.length ? b.join(" ") : "Nothing is open for this event."; }
    }
    if (role === "hcm" && /edit|can i/.test(x)) return "You can ask for a change on one field, approve the application and approve the report. You can read the event, but you can't check people in or pick winners.";
    if (role === "coach" && /partner|prize/.test(x)) return "MLH assigns partner challenges and you judge them. Organizers can't edit them; they add local categories.";
    if (role === "coach" && /report/.test(x)) return "Turnout, what went well, what to change and any incident. The HCM approves it.";
    if (role === "judge") {
      if (/other|see/.test(x)) return "No. You see your own sets and scores. Organizers see the totals.";
      if (/scor|work/.test(x)) return "You get sets of 5 tables, never the same table twice. Your top 3 in a set get 3, 2 and 1 points. A project's score is its points divided by its visits. About 4 minutes a table.";
    }
    return null;
  }

  function ask(s, role, q) {
    const x = String(q || "").toLowerCase(), c = counts(s), me = person(s, HERO), mine = project(s, HERO_PROJECT);
    if (!x.trim()) return "Ask me about tables, hardware, the agenda, judging or what is blocking you.";
    const more = askMore(s, role, x); if (more) return more;
    if (/check.?in|checked in/.test(x)) { if (role === "hacker") return me.checkedIn ? "You were checked in at " + time(me.checkedIn.at) + " by " + me.checkedIn.by + ". Nothing else to do." : "An organizer checks you in at the venue. I can't do it, and there is no second check-in."; return c.checkedIn + " of " + c.registered + " registered hackers are checked in. Organizers do that at the venue desk."; }
    if (/password|email|phone|address|\bcode\b/.test(x)) return role === "coach" ? "Partner codes are on your Partner codes page. I never post codes or contact details." : "I don't share codes or contact details. Ask " + STAFF.coach + " in person.";
    if (/who.*win|winner|pick.*winner/.test(x)) return s.event.announced ? s.challenges.map((k) => k.name + ": " + (s.awards[k.id].projectId ? project(s, s.awards[k.id].projectId).name : "no winner")).join(". ") + "." : "Judges score and organizers choose. I don't pick or guess winners.";
    if (/next|agenda|schedule|when/.test(x)) { const n = s.sessions.filter((y) => y.status !== "canceled" && y.start >= s.clock)[0]; return n ? "Next is " + n.title + " at " + time(n.start) + (n.roomId ? " in " + room(s, n.roomId).name : "") + "." : "Nothing else is on the agenda."; }
    if (role === "hacker") {
      if (/table|where/.test(x)) return mine.table ? mine.name + " is at table " + mine.table + " in " + room(s, mine.room).name + "." : "Tables appear here once the organizer publishes them. " + (mine.status === "draft" ? "Submit your project first." : "");
      if (/return|hardware|gear|borrow/.test(x)) { const l = s.loans.filter((y) => y.personId === HERO && y.status === "out"); return l.length ? "Still to return: " + l.map((y) => (y.qty - y.returned) + " x " + s.hardware.find((g) => g.id === y.gearId).name + " by " + time(y.due)).join(", ") + "." : "You have nothing to return."; }
      if (/submit|missing|project/.test(x)) { const b = checks(s, mine); return mine.status === "draft" || mine.status === "fix" ? (b.length ? "Before you can submit: " + b.join("; ") + "." : mine.name + " is ready. Press Submit on the Project page.") : mine.name + " is " + (mine.status === "ineligible" ? "not eligible. " + mine.note : mine.status) + ". Receipt " + mine.receipt + "."; }
      if (/track|challenge|prize/.test(x)) return tracksOf(s, mine).length ? "You entered " + tracksOf(s, mine).map((k) => challenge(s, k).name).join(", ") + "." : "You have not entered a challenge yet.";
      return "I can tell you about your table, your gear, your challenges or what is missing from your project.";
    }
    if (/block|stuck|left|missing/.test(x)) { const b = blockers(s); return b.length ? b.join(" ") : "Nothing is blocking you."; }
    if (/judg/.test(x)) return s.tablesPublished ? c.covered + " of " + c.accepted + " teams have " + s.judging.target + " visits. " + s.sets.filter((y) => y.status === "out").length + " judges are out now." : "You need " + judgesNeeded(c.accepted, s.judging.target, s.judging.minutes, s.judging.window) + " judges for " + c.accepted + " accepted projects. " + s.judges.filter((j) => j.on).length + " are on the list.";
    if (/room|full|table/.test(x)) { const p = planTables(s); return p.rooms.length ? p.rooms.map((r) => r.name + ": " + r.used + " of " + r.tables + " tables, " + r.people + " of " + r.limit + " people").join(". ") + "." : "No rooms yet."; }
    if (/hardware|gear/.test(x)) return c.gearOut + " items are out and " + s.loans.filter((l) => l.status === "asked").length + " requests are waiting.";
    return "Try: what is blocking us, how many judges do we need, which room is full, or what is next.";
  }
  function blockers(s) {
    const out = [], c = counts(s);
    if (s.app.status === "draft") { const m = missing(s); out.push(m.length ? m.length + " application answers are missing." : "The application is ready to send."); }
    if (s.app.status === "changes") out.push(s.app.hcm + " asked for a change on the application.");
    if (s.app.status === "submitted") out.push("The application is with " + s.app.hcm + ".");
    if (s.app.status === "approved" && !s.event.published) out.push("The event page is not published yet.");
    if (s.event.published && !s.tablesPublished) { const bad = s.projects.filter((p) => (p.status === "submitted" && checks(s, p).length) || p.status === "fix"); if (bad.length) out.push(bad.map((p) => p.name).join(", ") + (bad.length > 1 ? " need" : " needs") + " a fix before judging."); const w = s.loans.filter((l) => l.status === "asked").length; if (w) out.push(w + " hardware request" + (w > 1 ? "s are" : " is") + " waiting."); if (c.helpOpen) out.push(c.helpOpen + " team" + (c.helpOpen > 1 ? "s are" : " is") + " waiting for a coach."); }
    if (s.tablesPublished && !s.event.announced) s.challenges.forEach((k) => { if (s.awards[k.id]) return; const r = results(s, k.id); if (!r.rows.length) return; out.push(!r.ready ? k.name + ": " + r.wait + "." : r.tie ? k.name + " is a tie between " + r.leaders.length + " teams." : k.name + (k.by === "mlh" ? " needs " + STAFF.coach + " to pick a winner." : " needs a winner.")); });
    if (s.event.announced && !s.report.approved) out.push(STAFF.coach + " still has to send the report.");
    return out;
  }

  /* ---------- guided walkthrough: each step runs the same actions as the buttons ---------- */
  const must = (r) => { if (!r.ok) throw new Error(r.msg); return r; };
  const STEPS = [
    { role: "organizer", go: "application", title: "Send one application", what: "Copy the venue and shipping from the last event, then send it to MLH.", done: (s) => s.app.status !== "draft", run: (s) => { must(copyLast(s)); must(sendApp(s)); } },
    { role: "hcm", go: "applications", title: "The HCM spots a problem", what: "The target is 40 hackers but the venue only allows 30. Ask for a change on that one field.", done: (s) => s.app.notes.length > 0 || s.app.status === "approved", run: (s) => { must(askChange(s, "venueCapacity", "Your target is 40 but this says 30. Can the venue confirm a higher limit?")); } },
    { role: "organizer", go: "application", title: "Fix it and send it back", what: "The note sits next to the field. Update the limit to 60 and send.", done: (s) => s.app.notes.length > 0 && (s.app.status === "submitted" || s.app.status === "approved"), run: (s) => { must(setField(s, "venueCapacity", 60)); must(sendApp(s)); } },
    { role: "hcm", go: "applications", title: "Approve the event", what: "Approving opens setup, assigns a coach and adds the MLH partner challenges.", done: (s) => s.app.status === "approved", run: (s) => { must(approveApp(s)); } },
    { role: "organizer", go: "setup", title: "Build the agenda and publish", what: "Add rooms, a schedule and a local challenge. The organizer's own website updates as you edit.", done: (s) => s.event.published, run: (s) => { if (!s.rooms.length) must(useRooms(s)); if (!s.sessions.length) must(useSchedule(s)); if (!challenge(s, "c_beginner")) must(addChallenge(s, { id: "c_beginner", name: "Best Beginner Hack", prize: "Starter kits for the team", about: "For teams where everyone is at their first or second hackathon." })); must(publish(s)); } },
    { role: "hacker", go: "myhack", title: "Maya registers", what: "Signing in is not registering, and registering is not being checked in. The page shows all three.", done: (s) => person(s, HERO).registeredAt !== null, run: (s) => { must(register(s, HERO, { coc: true, share: true })); } },
    { role: "organizer", go: "checkin", title: "Check hackers in at the venue", what: "Organizers do this once, at the door. Nothing else in the app asks for it again.", done: (s) => Boolean(person(s, HERO).checkedIn), run: (s) => { must(simArrivals(s)); must(checkIn(s, "organizer", HERO)); } },
    { role: "hacker", go: "gear", title: "Borrow hardware and ask for help", what: "Check-in unlocked the hardware list. Maya asks for a Raspberry Pi kit, then asks a coach a question.", done: (s) => s.loans.some((l) => l.personId === HERO) && s.help.some((h) => h.personId === HERO), run: (s) => { s.clock = Math.max(s.clock, t(11, 50)); must(requestGear(s, HERO, "g_pi", 1)); must(askHelp(s, HERO, "Gemini answers in full sentences but we need a number for the water level.")); } },
    { role: "coach", go: "teams", title: "The coach gets a brief", what: "Open TideTable to see what they are building, how the partner tech works and what to ask. Then answer and hand out the kit.", done: (s) => s.help.some((h) => h.personId === HERO && h.status === "closed") && s.loans.some((l) => l.personId === HERO && l.status !== "asked"), run: (s) => { s.loans.filter((l) => l.status === "asked").forEach((l) => must(handOut(s, "coach", l.id))); s.help.filter((h) => h.status === "open").forEach((h) => must(closeHelp(s, h.id, "Ask Gemini for JSON with one number field, then read that field. Test it on one photo first."))); } },
    { role: "hacker", go: "project", title: "Submit the project", what: "A draft is clearly a draft. Submitting gives a receipt. Then simulate the other teams.", done: (s) => project(s, HERO_PROJECT).status !== "draft" && counts(s).projects > 1, run: (s) => { if (project(s, HERO_PROJECT).status === "draft") must(submitProject(s, HERO)); must(simSubmissions(s)); } },
    { role: "organizer", go: "projects", title: "Clear the two problems", what: "Rollcall has a teammate who was never checked in. Sprout Scout has no demo link. Fix both, then accept.", done: (s) => counts(s).accepted >= 12, run: (s) => { const c = s.people.find((p) => p.name === "Casey Lin"); if (!c.checkedIn) must(checkIn(s, "organizer", c.id)); const p = project(s, "p05"); if (p.status === "submitted" && checks(s, p).length) must(askFix(s, "p05", "Please add a demo link.")); if (p.status === "fix") must(simFix(s, "p05")); must(acceptReady(s)); } },
    { role: "organizer", go: "judging", title: "Seat teams and send judges out", what: "Tables respect room limits, power and access. Each judge gets a first set of five tables.", done: (s) => s.tablesPublished, run: (s) => { must(publishTables(s)); } },
    { role: "judge", go: "visits", title: "Judge a set of tables", what: "Priya picks a top 3 from her set and gets the next one, with no repeats. Then simulate the other judges.", done: (s) => s.tablesPublished && results(s, "c_overall").ready && s.challenges.every((c) => !c.judgeId || s.catPicks[c.id] || !results(s, c.id).rows.length), run: (s) => { must(simJudges(s)); } },
    { role: "coach", go: "prizes", title: "The coach picks MLH prizes", what: "Sam sees every entry for each partner with its proof, then writes why the winner wins.", done: (s) => s.challenges.length > 0 && s.challenges.filter((c) => c.by === "mlh").every((c) => s.awards[c.id] || !results(s, c.id).rows.length), run: (s) => { [["c_gemini", "p09", "Gemini reads the clip and the rule book, so the app cannot work without it."], ["c_eleven", "p11", "The spoken alert is the whole product, and it handles late buses well."]].forEach((x) => { if (challenge(s, x[0]) && !s.awards[x[0]] && results(s, x[0]).rows.length) must(pick(s, "coach", x[0], x[1], { checks: 4, reason: x[2] })); }); } },
    { role: "organizer", go: "results", title: "Settle the tie and announce", what: "Overall is tied, so a person decides and writes why. Then the winners go public everywhere at once.", done: (s) => s.event.announced, run: (s) => { s.challenges.filter((c) => c.by !== "mlh").forEach((c) => { if (s.awards[c.id]) return; const r = results(s, c.id); must(pick(s, "organizer", c.id, r.leaders[0] || null, { checks: 4, reason: r.tie ? "Judges agreed the live demo was clearer." : r.leaders.length ? "" : "Nobody entered this challenge." })); }); must(announce(s)); } },
    { role: "coach", go: "report", title: "Send the report", what: "The numbers are already filled in and match every other page. The coach adds a note and sends it to the HCM.", done: (s) => s.report.approved, run: (s) => { s.loans.filter((l) => l.status === "out").forEach((l) => must(giveBack(s, "coach", l.id, l.qty - l.returned))); must(approveReport(s, "coach", "Strong first event. The Gemini workshop filled up, so plan a second session. Most questions were about getting JSON back.")); } },
  ];
  // DevRelay (devrelay.so) watches a repo, drafts launch posts when a release ships, and publishes only what you approve.
  // Here a submitted project counts as the release. Drafts are built from the project; nothing is ever sent.
  const DEVRELAY_KINDS = [["x", "X post"], ["linkedin", "LinkedIn post"], ["changelog", "CHANGELOG entry"], ["readme", "README update"]];
  function devrelayDrafts(s, pid) {
    const p = project(s, pid); if (!p || p.status === "draft" || p.status === "fix") return [];
    const ev = s.app.data.name || "the hackathon", tag = "v1.0.0", stack = (p.stack || []).join(", ") || "a weekend of code";
    const tracks = tracksOf(s, p).map((c) => (PARTNERS[c] ? PARTNERS[c].tech : challenge(s, c).name)).filter(Boolean);
    const repo = p.repo || "your repo", demo = p.demo || "";
    const text = {
      x: `We shipped ${p.name} at ${ev}. ${p.pitch}\n\nBuilt with ${stack}.${demo ? "\nTry it: " + demo : ""}\nCode: ${repo}`,
      linkedin: `This weekend our team built ${p.name} at ${ev}.\n\n${p.pitch}\n\nWhat we used: ${stack}.${tracks.length ? "\nWe entered: " + tracks.join(", ") + "." : ""}\n\nThe code is open: ${repo}${demo ? "\nDemo: " + demo : ""}\n\nThanks to the organizers, mentors and judges.`,
      changelog: `## ${tag} - submitted at ${ev}\n\n### Added\n${(p.stack || []).map((x) => "- Uses " + x).join("\n") || "- First working version"}\n- ${p.pitch}\n\nReceipt ${p.receipt || "pending"}.`,
      readme: `## Demo\n\n${demo ? "Live: " + demo : "Add a demo link here."}\n\nBuilt at ${ev} (${tag}).${tracks.length ? " Entered: " + tracks.join(", ") + "." : ""}`,
    };
    const ok = ((s.devrelay || {})[pid] || {});
    return DEVRELAY_KINDS.map(([k, label]) => ({ kind: k, label, tag, text: text[k], approved: !!ok[k] }));
  }
  function approveDraft(s, pid, kind) {
    if (!devrelayDrafts(s, pid).some((d) => d.kind === kind)) return { ok: false, msg: "Submit the project first. DevRelay drafts from the release." };
    s.devrelay = s.devrelay || {}; s.devrelay[pid] = s.devrelay[pid] || {};
    if (s.devrelay[pid][kind]) return { ok: false, msg: "Already approved." };
    s.devrelay[pid][kind] = true; return { ok: true, msg: "Approved. With DevRelay connected, this would publish now. Nothing was posted." };
  }

  /* Partner connectors (connectors/, api/partners.js). When a partner isn't connected, these give the same
     answer shape from the in-browser record, so every feature still works and says it is simulated. */
  const PARTNER_TECH = {
    gemini: { name: "Gemini API", challenge: "c_gemini", layer: "ai", needs: ["GEMINI_API_KEY"], rule: "Use Gemini in a way the project could not do without.",
      feats: [["match", "Challenge fit", "Ranks the challenges a project fits and names the missing proof. Never ranks teams or picks winners."], ["draft", "Ducky drafts", "Drafts an answer from the event facts for a coach to approve. Refuses anything with contact details."]],
      edges: ["Gemini answers in plain text instead of JSON: falls back to keyword fit", "Free-tier rate limit: falls back and says so", "A challenge Gemini made up is dropped"] },
    elevenlabs: { name: "ElevenLabs", challenge: "c_eleven", layer: "ai", needs: ["ELEVENLABS_API_KEY"], rule: "Give the project a voice.",
      feats: [["speak", "Ducky reads aloud", "Plays Ducky's answer in a natural voice."], ["announce", "Venue announcements", "Turns an agenda change into a spoken announcement for the venue screen."]],
      edges: ["Browser blocks audio until a click: audio only plays from a button", "Quota used up: the browser's own voice reads it", "Long text is cut at a sentence"] },
    grok: { name: "Grok Bot (SpaceXSI)", challenge: null, layer: "ai", needs: ["XAI_API_KEY"], rule: "Use Cursor as your core coding agent and add a Grok Bot automation to your workflow (SpaceXSI raffle).",
      feats: [["triage", "Help desk triage", "A Grok Bot sorts each help request by partner and urgency, so the right coach sees a blocked team first."], ["digest", "Hourly digest", "A Grok Bot turns the last hour into one short post for hackers. A coach approves it."]],
      edges: ["Grok answers in prose instead of JSON: sorted by keyword instead", "A partner Grok made up is dropped", "A post with an email or phone number is refused"] },
    snowflake: { name: "Snowflake (Cortex)", challenge: null, layer: "ai", needs: ["SNOWFLAKE_ACCOUNT", "SNOWFLAKE_PAT"], rule: "Use the LLMs in Snowflake Cortex through the Snowflake APIs.",
      feats: [["recap", "Judges' recap", "Cortex writes a two-sentence recap of each project from its pitch, stack and proof. A judge approves it."], ["feedback", "Feedback mood", "Cortex scores hacker feedback from -1 to 1, so the organizer sees what went badly while there's time to fix it."]],
      edges: ["Cortex streams or answers in JSON: both are read", "Emails and phone numbers are taken out of feedback before it is sent", "A recap with contact details is not used"] },
    mongodb: { name: "MongoDB Atlas", challenge: "c_mongo", layer: "data", needs: ["MONGODB_URI"], rule: "Build the hack using MongoDB Atlas.",
      feats: [["save", "Shared event record", "One document per event, so every role and device sees the same data."], ["load", "Open on a new device", "Loads the latest record with its version and save time."], ["checkin", "Check-in that counts once", "One document per person, so a double scan or two desks at once count once."]],
      edges: ["Someone saved first: nothing is overwritten, you see their version", "Server IP not on the Atlas access list: clear message, local copy kept", "Record over 4 MB: refused before sending"] },
    tigerdata: { name: "Tiger Data", challenge: "c_tiger", layer: "data", needs: ["TIGER_DATABASE_URL"], rule: "Do something useful with data that changes over time.",
      feats: [["arrivals", "Arrivals chart", "Check-ins per 15 minutes with time_bucket, for the live desk and the HCM report."], ["pace", "Judging pace", "Visits per hour and the hours left at that pace, so the organizer acts early."], ["log", "Event log", "Every check-in, loan, visit and submit as a time series. Retries count once."]],
      edges: ["SSL missing from the connection: refused with a clear message", "Time without a time zone: stored as timestamptz", "A retried check-in is not counted twice"] },
    vultr: { name: "Vultr", challenge: "c_vultr", layer: "run", needs: ["VULTR_API_KEY", "WEBHOOK_SECRET"], rule: "Run the project on Vultr's cloud.",
      feats: [["webhook", "Organizer webhooks", "Sends agenda, check-in and winner changes to the organizer's own site, signed."], ["health", "Where it runs", "Lists the Vultr instances and regions serving the event."]],
      edges: ["Webhook to http or a private address: refused", "Their site is down: one retry, then queued", "App only listening on localhost: the Docker image listens on 0.0.0.0"] },
    godaddy: { name: "GoDaddy Registry", challenge: null, layer: "run", needs: ["GODADDY_API_KEY", "GODADDY_API_SECRET"], rule: "Register your project's domain name with GoDaddy Registry.",
      feats: [["check", "Find a domain", "Turns the project name into names on GoDaddy Registry endings (.co, .us, .biz and more) and shows which are free."], ["point", "Point it at the demo", "Once the team owns the name, points www at the demo so judges open the real domain."]],
      edges: ["Never buys a domain: the team registers it", "Spaces and emoji in the name are cleaned, labels cut at 63 characters", "Pointing a domain the account doesn't own says so"] },
    dottech: { name: ".Tech Domains (Radix)", challenge: null, layer: "run", needs: [], rule: "Give the project a .tech domain name (Best .Tech Domain Name).",
      feats: [["check", "Find a .tech name", "Turns the project name into .tech names and checks the registry, with no key, which are free."], ["dns", "Point it at the demo", "Gives the exact DNS record to add once the team owns the name."]],
      edges: ["Never registers: the team uses the MLH offer on get.tech", "A free name answers 404, which is not an error", "Same name cleaning as GoDaddy Registry, so both lists match"] },
    solana: { name: "Solana (devnet)", challenge: "c_solana", layer: "chain", needs: ["SOLANA_DEVNET_SECRET"], rule: "Use the network for something that needs it.",
      feats: [["badge", "Winner badge", "Writes a winner badge as a devnet memo, so the team can prove the award."], ["verify", "Check a badge", "Reads a badge back from its signature."], ["balance", "Fee wallet", "Shows the devnet fee balance and asks for an airdrop when low."]],
      edges: ["Mainnet RPC set by mistake: refused", "No devnet SOL for fees: says so and offers an airdrop", "No names or emails go on chain"] },
    dev: { name: "DEV", challenge: null, layer: "share", needs: ["DEV_API_KEY"], rule: "Publish what you built on DEV (DEV Writing Challenge).",
      feats: [["draft", "Save to DEV", "Saves the project post as an unpublished DEV draft. The hacker publishes it."]],
      edges: ["Never publishes by itself", "At most 4 tags, title cut to 128 characters", "A refused post says which field to fix"] },
    devrelay: { name: "DevRelay", challenge: null, layer: "share", needs: ["GITHUB_TOKEN", "DEVRELAY_REPO"], rule: "Best DevRelay usage or feedback.",
      feats: [["release", "Ship the release", "Creates the GitHub release DevRelay watches, from the CHANGELOG draft. DevRelay then drafts the posts for approval."]],
      edges: ["Tag already released: reported, not duplicated", "Tag must look like v1.0.0", "Release stays a draft unless DEVRELAY_PUBLISH=1"] },
    entire: { name: "Entire", challenge: null, layer: "share", needs: ["GITHUB_TOKEN"], rule: "Use Entire's Sessions, Graph or Brain, and share the agent sessions behind the project in the write-up.",
      feats: [["sessions", "How it was built", "Lists the agent sessions Entire saved in the project's repo, newest first, for judges and coaches."], ["story", "Sessions in the write-up", "Turns those sessions into a short section for the DEV and Devpost write-up."]],
      edges: ["No checkpoints in the repo yet: says how to turn Entire on", "Repo given as a link or owner/name", "At most 20 sessions, only reads"] },
  };
  const words = (t) => String(t || "").toLowerCase().match(/[a-z0-9]{4,}/g) || [];
  function offline(s, p, op, x) {
    x = x || {};
    if (p === "gemini" && op === "match") {
      const pr = project(s, x.pid || HERO_PROJECT), have = new Set(words(pr.pitch + " " + pr.stack.join(" ")));
      return s.challenges.filter((c) => c.id !== "c_overall").map((c) => {
        const partner = PARTNERS[c.id], tech = partner ? partner.tech : "";
        const uses = !!tech && pr.stack.some((k) => k.toLowerCase().includes(tech.toLowerCase().split(" ")[0]));
        const hit = words(c.name + " " + c.about + " " + (partner ? partner.does : "")).filter((w) => have.has(w)).length, fit = uses ? 85 + Math.min(10, hit * 2) : Math.min(60, 10 + hit * 12);
        return { id: c.id, fit, why: uses ? tech + " is in your stack." : hit ? "Some of your pitch matches what it asks for." : "Nothing in the project uses it yet.", missing: uses ? (partner ? "Be ready for: " + partner.ask[0] : "") : partner ? "First step: " + partner.first : "" };
      }).sort((a, b) => b.fit - a.fit);
    }
    if (p === "gemini" && op === "draft") return { answer: ask(s, x.role || "hacker", x.question || "") || "I don't share that. Ask your coach in person.", needsApproval: true };
    if (p === "elevenlabs") { const t = op === "announce" ? "Attention hackers. " + x.title + (x.cancelled ? " is cancelled." : " has moved" + (x.room ? " to " + x.room : "") + (x.at ? " at " + x.at : "") + ".") : String(x.text || ""); return { text: t.slice(0, 600), browserVoice: true }; }
    if (p === "mongodb" && op === "save") return { conflict: false, version: (x.baseVersion || 0) + 1, savedAt: time(s.clock), local: true };
    if (p === "mongodb" && op === "load") return { found: false, local: true };
    if (p === "mongodb" && op === "checkin") { const who = person(s, x.personId); return { first: !!who && !who.checkedIn, total: s.people.filter((k) => k.checkedIn).length, local: true }; }
    if (p === "tigerdata" && op === "arrivals") {
      const b = {}; s.people.filter((k) => k.checkedIn).forEach((k) => { const m = Math.floor(k.checkedIn.at / 15) * 15; b[m] = (b[m] || 0) + 1; });
      return Object.keys(b).map(Number).sort((a, c) => a - c).map((m) => ({ t: time(m), n: b[m] }));
    }
    if (p === "tigerdata" && op === "pace") { const c = counts(s), done = s.sets.filter((k) => k.status === "done").reduce((n, k) => n + k.tables.length, 0), need = s.projects.filter((k) => k.status === "accepted").length * s.judging.target; return { done, left: Math.max(0, need - done), local: true, note: c ? "From the sets judges finished." : "" }; }
    if (p === "tigerdata" && op === "log") return { added: true, local: true };
    if (p === "vultr" && op === "webhook") return { delivered: false, queued: true, note: "Queued here. With Vultr connected it is sent and signed." };
    if (p === "vultr" && op === "health") return { instances: [{ label: "vercel-static", region: "edge", status: "simulated" }] };
    if (p === "solana" && op === "badge") { let h = 0; const m = "ducky-badge v1 event=" + (x.eventId || "") + " award=" + (x.awardId || "") + " project=" + (x.projectId || ""); for (const ch of m) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return { signature: "SIM-" + h.toString(36).toUpperCase(), memo: m, cluster: "simulated" }; }
    if (p === "solana" && op === "verify") return { found: /^SIM-/.test(x.signature || ""), simulated: true };
    if (p === "solana" && op === "balance") return { sol: 0, low: true, simulated: true };
    if (p === "dev" && op === "draft") return { copied: true, note: "Copy the draft and paste it into a new DEV post." };
    if (p === "devrelay" && op === "release") return { created: false, drafts: devrelayDrafts(s, x.pid || HERO_PROJECT).length, note: "The drafts are on the project page. Connect DevRelay to the repo to publish them." };
    if (p === "grok" && op === "triage") { const t = String(x.text || "").toLowerCase(), hit = (x.partners || []).find((id) => { const k = PARTNERS[id]; return k && t.includes(k.tech.toLowerCase().split(" ")[0]); }) || ""; return { partner: hit, topic: hit ? PARTNERS[hit].tech : "General", urgent: /block|stuck|deadline|broken|can't|cannot/.test(t), byKeyword: true }; }
    if (p === "grok" && op === "digest") { const c = counts(s); return { post: c.checkedIn + " hackers checked in, " + c.projects + " projects submitted. " + (x.next ? "Next up: " + x.next + "." : "Check the agenda for what's next."), needsApproval: true }; }
    if (p === "godaddy" && op === "check") { const l = String(x.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 63) || "project"; return [".co", ".us", ".biz", ".club", ".design", ".live"].map((t, i) => ({ domain: l + t, available: i % 2 === 0, price: null, simulated: true })); }
    if (p === "godaddy" && op === "point") return { domain: x.domain || "", www: x.target || "", note: "Add a CNAME for www pointing at " + (x.target || "the demo") + " in the domain's DNS settings." };
    if (p === "snowflake" && op === "recap") { const pr = project(s, x.pid || HERO_PROJECT); return { recap: pr.name + ": " + pr.pitch + " Built with " + (pr.stack || []).join(", ") + ".", needsApproval: true, simulated: true }; }
    if (p === "snowflake" && op === "feedback") { const bad = /long|slow|cold|late|lost|loud|broken|no /i, list = (x.comments || []).map((c) => ({ text: c, score: bad.test(c) ? -0.6 : 0.6 })); return { average: list.length ? Math.round(list.reduce((a, b) => a + b.score, 0) / list.length * 100) / 100 : 0, worst: list.filter((k) => k.score < 0).slice(0, 3), count: list.length, byKeyword: true }; }
    if (p === "dottech" && op === "check") { const l = String(x.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 63) || "project"; return [l, l.replace(/-/g, "") + "app", "get" + l.replace(/-/g, "")].map((d, i) => ({ domain: d + ".tech", available: i > 0, simulated: true })); }
    if (p === "dottech" && op === "dns") return { domain: x.domain || "", records: [{ type: "CNAME", name: "www", value: x.target || "", ttl: 600 }], note: "Add this in get.tech's DNS settings." };
    if (p === "entire" && (op === "sessions" || op === "story")) {
      const pr = project(s, x.pid || HERO_PROJECT), list = [["Plan the data model with the agent", 610], ["Build the map view", 720], ["Fix the upload bug judges hit", 905]].map((k, i) => ({ id: "sim" + (i + 1), at: time(k[1]), title: k[0] }));
      return op === "story" ? { sessions: list, markdown: "## How we built it with agents\n\n" + list.map((k) => "- " + k.title).join("\n") + "\n", simulated: true } : { project: pr.name, sessions: list, simulated: true };
    }
    return null;
  }


  /* ---------- MLH mock contract ----------
     The event record as the tables of a mock contract suggested by MLH's internal-tools assistant for
     contractor demos. It is NOT MLH's real Core or DEV schema. Offline only, made-up people, fake ids. */
  const MLH_TZ = "America/New_York";
  function isoAt(date, mins) { const h = String(Math.floor(mins / 60)).padStart(2, "0"), m = String(mins % 60).padStart(2, "0"); return date + "T" + h + ":" + m + ":00-05:00"; }
  function hm(x) { const [h, m] = String(x || "00:00").split(":").map(Number); return t(h, m); }
  function mlhTables(s) {
    const d = s.app.data, ev = "ev_" + s.event.slug, mode = { "In person": "in_person", Digital: "digital", Online: "digital", Hybrid: "hybrid" }[d.format] || "in_person";
    const sponsorOf = (c) => (c.by === "mlh" && PARTNERS[c.id] ? "sp_" + c.id.replace(/^c_/, "") : null);
    const sub = s.projects.filter((p) => p.status !== "draft");
    const sat = { id: "sq_satisfaction", event_id: ev, prompt: "How satisfied were you with the event?", kind: "scale", min_score: 1, max_score: 5 };
    const nps = { id: "sq_recommend", event_id: ev, prompt: "How likely are you to recommend this event to a friend?", kind: "scale", min_score: 0, max_score: 10 };
    return {
      events: [{ id: ev, name: d.name, delivery_mode: mode, starts_at: isoAt(d.date, hm(d.start)), ends_at: isoAt(d.date, hm(d.end)), time_zone: MLH_TZ, venue_name: s.rooms.length ? (d.venue || s.rooms[0].name) : null }],
      registrations: s.people.map((p) => ({ id: "rg_" + p.id, event_id: ev, attendee_id: "at_" + p.id,
        status: p.canceled ? "canceled" : p.checkedIn ? "checked_in" : p.registeredAt !== null ? "registered" : "applied",
        registered_at: p.registeredAt === null ? null : isoAt(d.date, p.registeredAt), checked_in_at: p.checkedIn ? isoAt(d.date, p.checkedIn.at) : null })),
      projects: sub.map((p) => ({ id: "pr_" + p.id, title: p.name })),
      event_submissions: sub.map((p) => ({ project_id: "pr_" + p.id, event_id: ev })),
      project_members: [].concat(...sub.map((p) => p.team.map((h) => ({ project_id: "pr_" + p.id, attendee_id: "at_" + h })))),
      prize_categories: s.challenges.map((c) => ({ id: "pc_" + c.id, event_id: ev, name: c.name, sponsor_id: sponsorOf(c) })),
      prize_entries: [].concat(...sub.map((p) => (p.tracks || []).filter((c) => challenge(s, c)).map((c) => ({ project_id: "pr_" + p.id, prize_category_id: "pc_" + c })))),
      survey_questions: [sat, nps],
      survey_answers: s.feedback.map((f) => ({ question_id: sat.id, value: f.rating })),
      challenge_entries: [],
    };
  }
  function runTo(n) { const s = seed(); for (let i = 0; i < n; i += 1) STEPS[i].run(s); return s; }

  return { PARTNER_TECH, offline, mlhTables, DEVRELAY_KINDS, devrelayDrafts, approveDraft, HERO, HERO_PROJECT, STAFF, FORM, FIELD, MLH_SESSIONS, PARTNERS, CRITERIA, CODE_CHECKS, setPartner, fits, toggleTrack, PHASES, STEPS, seed, runTo, time, hhmm, mins, person, project, room, challenge, judge, tracksOf, counts, phase, missing, checks, blockers, openItems, gearLeft, planTables, judgesNeeded, results, api, ask, ACCESS, ACCESS_ROLES, access, QUESTIONS,
    setField, copyLast, sendApp, askChange, approveApp, useRooms, saveRoom, removeRoom, useSchedule, saveSession, cancelSession, restoreSession, addChallenge, removeChallenge, publish, register, checkIn, undoCheckIn, simArrivals, join, leave, requestGear, handOut, giveBack, askHelp, closeHelp, sendCode, redeem, saveProject, submitProject, simSubmissions, accept, acceptReady, askFix, simFix, reject, unreject, setSubmissions, publishTables, setJudging, toggleJudge, setCatJudge, dispatch, nextSet, scoreTable, total, suggest, wantTop, canJudgeCat, turnIn, dropTable, catPick, simJudges, closeJudging, accepted, visits, inHand, pick, clearAward, announce, sendFeedback, approveReport };
});
