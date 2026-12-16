const EVENTS = [
  ["HackPrix Season 3", "JUN 13 – 14", "Hyderabad, Telangana, IN", ["In-Person"]],
  ["JAMHacks 10", "JUN 12 – 14", "Waterloo, Ontario, CA", ["In-Person", "High School"]],
  ["Global Hack Week: Hacking for Good", "JUN 12 – 18", "Everywhere, Worldwide", ["Digital"]],
  ["Hack4Her", "JUN 06 – 07", "Monterrey, Nuevo Leon, MX", ["In-Person", "Diversity"]],
  ["MPC Hacks", "MAY 30 – 31", "Montreal, Quebec, CA", ["In-Person"]],
  ["Quackhacks 3", "MAY 30 – 31", "Eugene, Oregon, US", ["In-Person"]],
  ["HackHCC", "MAY 22 – 23", "Houston, TX, US", ["In-Person"]],
  ["DesignVerse", "MAY 16 – 17", "Riverside, California, US", ["In-Person", "Diversity"]],
  ["Midnight Hackathon", "MAY 15 – 17", "Everywhere, Worldwide, US", ["Digital"]],
  ["KentHackIt", "MAY 09 – 10", "Canterbury, Kent, GB", ["In-Person"]],
  ["MasseyHacks", "MAY 09 – 10", "Windsor, Ontario, CA", ["In-Person", "High School"]],
  ["INTERHACK BCN", "MAY 09 – 10", "Barcelona, Barcelona, ES", ["In-Person"]],
  ["HackDavis 2026 Hackathon", "MAY 09 – 10", "Davis, California, US", ["In-Person"]],
  ["NMIT Hacks", "MAY 08 – 10", "Bengaluru, Karnataka, IN", ["In-Person", "Diversity"]],
  ["Global Hack Week: GenAI", "MAY 08 – 14", "Everywhere, Worldwide", ["Digital"]],
  ["ConHacks 2026", "APR 28 – 30", "Waterloo, Ontario, CA", ["In-Person"]],
  ["Hack Arizona", "APR 25 – 26", "Tucson, Arizona, US", ["In-Person"]],
  ["BroncoHacks 2026", "APR 25 – 26", "Pomona, California, US", ["In-Person"]],
  ["KeanUHackThis", "APR 25 – 26", "Union, New Jersey, US", ["In-Person"]],
  ["Hackabull VII", "APR 25 – 26", "Tampa, Florida, US", ["In-Person"]],
  ["BearHacks 2026", "APR 24 – 26", "Mississauga, Ontario, CA", ["In-Person"]],
  ["HackUPC", "APR 24 – 26", "Barcelona, Catalonia, ES", ["In-Person"]],
  ["Hacktech", "APR 24 – 26", "Pasadena, California, US", ["In-Person"]],
  ["LA Hacks", "APR 24 – 26", "Los Angeles, California, US", ["In-Person"]],
].map(([name, when, where, tags], index) => ({ id: "ev" + index, name, when, where, tags }));

const NAMES = [
  ["OrganizerHQ Ducky", "OrganizerHQ, with Ducky the Debugger on the door.", true],
  ["Standings", "Where the weekend’s results are kept."],
  ["Roster", "Registration, the scan, and the team, in one book."],
  ["Assembly", "The room organizers and coaches already share."],
  ["Pavilion", "A public front for the season, with the desk behind it."],
  ["Season Desk", "The same desk, every event on the schedule."],
  ["The Circuit", "One operating picture from Davis to Hyderabad."],
  ["Leaguebook", "The record a league actually closes the weekend on."],
  ["Program Office", "Planning, judging, and the report after the room is quiet."],
  ["The Floor", "What is blocked, who owns it, and what unblocks it."],
];

const PARTNERS = [
  ["spacexsi", "SpaceXSI", "built with", "Cursor and Grok built this desk."],
  ["gemini", "Gemini", "mock", "Decision 1 is the intended ranker. This rehearsal does not call it."],
  ["elevenlabs", "ElevenLabs", "mock", "Room changes stay as text. No audio call is made."],
  ["entire", "Entire", "mock", "Repo links are stored. The forge is not connected."],
  ["solana", "Solana", "mock", "A winner can carry a sim-ed25519 string. It is not a transaction."],
  ["tiger", "Tiger Data", "mock", "Check-ins by hour are counted locally."],
  ["mastra", "Mastra", "mock", "Host routes a question, or hands it to a person."],
  ["presage", "Presage", "fail closed", "No camera. Check-in is the scan."],
  ["vultr", "Vultr", "mock", "A deploy target on the map. Nothing is provisioned."],
  ["digitalocean", "DigitalOcean", "mock", "Jev is the backup model and is not called."],
  ["snowflake", "Snowflake", "mock", "The report count is local, in the shape of a warehouse query."],
  ["auth0", "Auth0", "fail closed", "Sign-in here is a rehearsal role, not a password."],
  ["mongodb", "MongoDB Atlas", "mock", "Projects and reviews are one local document set."],
  ["tech", ".Tech", "mock", "No domain is registered from this desk."],
  ["godaddy", "GoDaddy Registry", "mock", "No registry lookup is made."],
  ["commit", "Commit Fellowship", "mock", "A draft note is not an application."],
  ["devto", "DEV", "mock", "A submitted project can draft a post. It is not published."],
  ["devrelay", "DevRelay", "mock", "Submission fields are ready. This page does not submit to MLH."],
  ["mymlh", "MyMLH", "public", "The schedule is the public season page. Core is not pulled."],
];

const NOW = "2026-04-18T21:00:00.000Z";
const CHECKED = "2026-04-18T12:40:00.000Z";

function seed() {
  return {
    role: "coach",
    eventId: "ev12",
    filter: "All",
    people: [
      ["ppl_avery", "Avery Chen", "avery@example.com", CHECKED, null],
      ["ppl_jordan", "Jordan Blake", "jordan@example.com", CHECKED, null],
      ["ppl_sam", "Sam Okonkwo", "sam@example.com", CHECKED, null],
      ["ppl_riley", "Riley Patel", "riley@example.com", CHECKED, null],
      ["ppl_casey", "Casey Nguyen", "casey@example.com", null, null],
      ["ppl_morgan", "Morgan Ibarra", "morgan@example.com", CHECKED, null],
    ].map(([id, name, email, checkedInAt, correction]) => ({
      id, name, email, checkedInAt, correction, registered: true,
    })),
    projects: [
      ["prj_lantern", "Lantern", "A check-in desk that keeps a repeated scan from counting twice.", "ppl_avery", "submitted", ["local"], "HRB-lantern", true],
      ["prj_docknote", "Docknote", "Shared tasks with a named owner.", "ppl_jordan", "submitted", ["local"], "HRB-docknote", false],
      ["prj_signaljar", "Signaljar", "A slate that leaves a missing score blank.", "ppl_sam", "submitted", ["local"], "HRB-signaljar", false],
      ["prj_northline", "Northline", "Ranks a track and shows the missing evidence.", "ppl_riley", "submitted", ["partner"], "HRB-northline", true],
      ["prj_paperweight", "Paperweight", "A rubric a judge can finish at the table.", "ppl_casey", "submitted", ["partner"], "HRB-paperweight", false],
      ["prj_map", "Unfinished Map", "A floor map. The fit report is locked. There is no receipt.", "ppl_morgan", "draft", ["local"], null, true],
    ].map(([id, name, blurb, member, status, tracks, receipt, fitLocked]) => ({
      id, name, blurb, members: [member], status, tracks, receipt, fitLocked, table: null,
    })),
    reviews: [
      ["r_a1", "prj_lantern", "local", "j_priya", "Priya Shah", 9],
      ["r_a2", "prj_lantern", "local", "j_evan", "Evan Brooks", 7],
      ["r_b1", "prj_docknote", "local", "j_priya", "Priya Shah", 8],
      ["r_b2", "prj_docknote", "local", "j_evan", "Evan Brooks", 8],
      ["r_c1", "prj_signaljar", "local", "j_priya", "Priya Shah", 10],
      ["r_c2", "prj_signaljar", "local", "j_evan", "Evan Brooks", null],
      ["r_d1", "prj_northline", "partner", "j_evan", "Evan Brooks", 9],
      ["r_d2", "prj_northline", "partner", "j_noah", "Noah Adeyemi", 9],
      ["r_e1", "prj_paperweight", "partner", "j_evan", "Evan Brooks", 7],
      ["r_e2", "prj_paperweight", "partner", "j_noah", "Noah Adeyemi", 7],
    ].map(([id, projectId, trackId, judgeId, judgeName, score]) => ({
      id, projectId, trackId, judgeId, judgeName, score, conflict: false,
    })),
    awards: [],
    ties: [],
    benefits: [],
    imports: [],
    gallery: "private",
    reportApproved: false,
    notes: "Gemini questions were about creating the key, not about the model.",
    ticket: { number: "001", borrower: "ppl_jordan", status: "open", pico: 1, cable: 2 },
    waitlist: [],
    workshops: [
      { id: "ws_gemini", title: "Decision model lab", capacity: 2, seats: ["ppl_riley", "ppl_sam"], wait: [] },
      { id: "ws_judge", title: "Judging table walkthrough", capacity: 8, seats: ["ppl_avery"], wait: [] },
    ],
    discord: [],
    discordPublic: ["Host is in the event channel. Partner codes stay at the desk."],
    slack: [{ from: "HCM", text: "Need the shipment state before the organizer meeting." }],
    tasks: [
      ["Cocoa service", "Cleanup owner is still open."],
      ["Sponsor shipment", "Carrier says delivered. The room does not have the boxes. Delivered is not ready."],
    ],
    flash: "",
  };
}

const KEY = "organizerhq-ducky-v1";
let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.people && parsed.projects) {
        if (parsed.role === "acm") parsed.role = "hcm";
        return parsed;
      }
    }
  } catch (error) { /* fixture */ }
  return seed();
}
function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
}
function reset() {
  const eventId = state.eventId;
  state = seed();
  state.eventId = eventId;
  state.flash = "Sample operations reloaded. The season schedule stayed.";
  save();
  render();
}

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[ch]));
}
function person(id) { return state.people.find((item) => item.id === id); }
function project(id) { return state.projects.find((item) => item.id === id); }
function currentEvent() { return EVENTS.find((item) => item.id === state.eventId) || EVENTS[12]; }
function say(message) { state.flash = message; save(); render(); }
function nameOf(id) { return person(id)?.name || "Unknown"; }

function board(trackId) {
  const rows = state.projects
    .filter((item) => item.status === "submitted" && item.tracks.includes(trackId))
    .map((item) => {
      const attendance = item.members.every((id) => person(id)?.checkedInAt);
      const reviews = state.reviews.filter((review) => review.projectId === item.id && review.trackId === trackId && !review.conflict);
      const missing = reviews.filter((review) => review.score === null).length;
      const scored = reviews.filter((review) => review.score !== null);
      const complete = attendance && missing === 0 && scored.length >= 2;
      const mean = complete ? scored.reduce((sum, review) => sum + review.score, 0) / scored.length : null;
      return { id: item.id, name: item.name, attendance, missing, scored: scored.length, complete, mean };
    });
  const blocked = rows.some((row) => !row.complete);
  const ready = rows.filter((row) => row.complete);
  const top = ready.reduce((best, row) => Math.max(best, row.mean), 0);
  const leaders = ready.filter((row) => row.mean === top).map((row) => row.id);
  const tie = !blocked && leaders.length > 1;
  const decision = state.ties.find((item) => item.trackId === trackId);
  return {
    rows, blocked, tie, leaders,
    decision: decision && leaders.includes(decision.winnerId) ? decision : null,
    canConfirm: !blocked && leaders.length > 0 && (!tie || (decision && leaders.includes(decision.winnerId))),
    reason: rows.filter((row) => !row.complete).map((row) => (
      row.attendance ? row.name + " is missing a score" : row.name + " is missing a check-in"
    )).join(". "),
  };
}

function counts() {
  return {
    registrations: state.people.length,
    checkedIn: state.people.filter((item) => item.checkedInAt).length,
    submitted: state.projects.filter((item) => item.status === "submitted").length,
    reviews: state.reviews.filter((item) => item.score !== null && !item.conflict).length,
    awards: state.awards.length,
  };
}

function visibleProjects() {
  if (state.role === "hacker") return state.projects.filter((item) => item.members.includes("ppl_avery"));
  if (state.role === "judge") {
    const ids = new Set(state.reviews.filter((item) => item.judgeId === "j_priya").map((item) => item.projectId));
    return state.projects.filter((item) => ids.has(item.id));
  }
  return state.projects;
}

function correctCasey() {
  if (state.role !== "coach") return say("A coach records the correction.");
  const casey = person("ppl_casey");
  casey.checkedInAt = casey.checkedInAt || NOW;
  casey.correction = "Casey was at the side entrance.";
  say("Correction saved for Casey Nguyen. An older import cannot undo it.");
}
function reimport() {
  const casey = person("ppl_casey");
  state.imports.push(casey.correction ? "Kept Casey Nguyen’s reviewed check-in." : "Left the missing scan. The file is older than a coach correction.");
  say("Import finished. 6 matched, 1 duplicate skipped, 2 rejected. The roster is still 6.");
}
function recordSix() {
  if (state.role === "judge" || state.role === "hacker") return say("A coach records the score Evan calls in.");
  const review = state.reviews.find((item) => item.id === "r_c2");
  if (review.score !== null) return say("That score is already recorded. The review count did not change.");
  review.score = 6;
  state.ties = state.ties.filter((item) => item.trackId !== "local");
  say("Recorded 6 for Evan Brooks. A blank was not stored as zero.");
}
function saveTie() {
  const reason = document.querySelector("#tie")?.value || "";
  const local = board("local");
  if (!local.tie) return say("This track is not waiting on a tie.");
  if (reason.trim().length < 12 || /alphabet|alphabetical|\bai\b|model|random/i.test(reason)) {
    return say("Write a human reason. Alphabetical order and a model are not the tie process.");
  }
  state.ties = state.ties.filter((item) => item.trackId !== "local");
  state.ties.push({ trackId: "local", winnerId: "prj_lantern", reason: reason.trim() });
  say("Tie decision saved. You can confirm the winner.");
}
function confirm(trackId) {
  const info = board(trackId);
  if (trackId === "local" && state.role !== "organizer") return say("An organizer confirms the local winner.");
  if (trackId === "partner" && state.role !== "coach") return say("A coach confirms the partner winner.");
  if (!info.canConfirm) return say(info.blocked ? info.reason + "." : "Resolve the tie with a written reason before confirming.");
  const winnerId = info.tie ? info.decision.winnerId : info.leaders[0];
  state.awards = state.awards.filter((item) => item.trackId !== trackId);
  state.awards.push({ trackId, projectId: winnerId });
  say(project(winnerId).name + " is the saved winner. The gallery is still private.");
}
function announce() {
  if (state.awards.length < 2) return say("Mark a winner on every track before the gallery goes public.");
  state.gallery = "public";
  say("Winners announced. Submissions are public.");
}
function approve() {
  if (state.role !== "coach") return say("The coach approves the report.");
  state.reportApproved = true;
  say("Report approved.");
}
function issue() {
  if (state.role !== "coach") return say("Only a coach issues a simulated benefit.");
  if (state.benefits.length) return say("Already issued. Same record ben_1. A second click did not create another code.");
  state.benefits.push({ id: "ben_1", code: "SIM-GEMINI-001" });
  say("Simulated benefit ben_1. The code is not a real credential.");
}
function ret(part) {
  const ticket = state.ticket;
  if (ticket.status === "closed") return say("Ticket 001 is already closed.");
  if (part === "both") {
    if (ticket.pico < 1 || ticket.cable < 1) return say("You can only return what is still out.");
    ticket.pico -= 1;
    ticket.cable -= 1;
  } else if (ticket.cable < 1) return say("You can only return what is still out.");
  else ticket.cable -= 1;
  if (ticket.pico === 0 && ticket.cable === 0) {
    ticket.status = "closed";
    return say("Ticket 001 is closed. Reminders stop.");
  }
  const left = [ticket.pico ? ticket.pico + " board" : "", ticket.cable ? ticket.cable + " cable" : ""].filter(Boolean).join(", ");
  say("Ticket 001 still has " + left + " out.");
}
function askHost(surface, question) {
  const q = question.toLowerCase();
  if (/code|promo|secret|api key|credential/.test(q)) {
    if (surface === "discord") {
      state.discord.push({ q: question, draft: "I can’t post partner credentials in the channel. A coach will meet you at the partner desk.", status: "queued" });
      return say("Draft queued. Nothing was posted.");
    }
    return say("Partner credentials stay off this surface.");
  }
  if (surface !== "hq" && /email|phone|casey|avery|@/.test(q)) {
    return say("Host will not read the roster or another person’s attendance here.");
  }
  if (surface === "discord") {
    const draft = /submit|deadline|close/.test(q)
      ? "Submissions close at 6:00 PM ET on the event Saturday. A saved draft is not a receipt."
      : "Check-in is at the venue desk. A coach has anything that is not on the public schedule.";
    state.discord.push({ q: question, draft, status: "queued" });
    return say("Draft queued for a coach. The channel is unchanged.");
  }
  if (surface === "slack") {
    if (/ship|box|deliver/.test(q)) {
      state.slack.push({ from: "Host", text: state.tasks[1][1] });
      return say(state.tasks[1][1]);
    }
    const c = counts();
    const text = c.registrations + " registrations, " + c.checkedIn + " checked in, " + c.submitted + " submitted, " + c.awards + " awards. Names stay on the desk.";
    state.slack.push({ from: "Host", text });
    return say(text);
  }
  if (/scan|checked/.test(q)) {
    if (state.role === "hacker" || state.role === "judge") return say("Ask a coach. Host will not read the roster to this role.");
    const missing = state.people.filter((item) => !item.checkedInAt).map((item) => item.name);
    return say(missing.length ? "Still to scan: " + missing.join(", ") + "." : "Everyone registered is checked in.");
  }
  const local = board("local");
  const partner = board("partner");
  say("Local: " + (local.blocked ? local.reason : local.tie ? "tied" : "ready") + ". Partner: " + (partner.blocked ? partner.reason : "ready") + ".");
}
function resolveQueue(index, action) {
  if (state.role !== "coach") return say("A coach approves or rejects the reply.");
  const item = state.discord[index];
  if (!item || item.status !== "queued") return;
  item.status = action;
  if (action === "approved") state.discordPublic.push(item.draft);
  say(action === "approved" ? "Posted the approved draft once. It does not include a code." : "Host stayed quiet.");
}

function checks() {
  const casey = person("ppl_casey");
  const signal = state.reviews.find((item) => item.id === "r_c2");
  const local = board("local");
  const c = counts();
  const map = project("prj_map");
  return [
    ["Unfinished Map stays a draft while its fit report is locked.", map.status === "draft" && map.fitLocked],
    ["Casey’s missing scan is visible, or a correction is on the record.", !casey.checkedInAt || casey.correction],
    ["A coach corrected Casey’s check-in.", Boolean(casey.checkedInAt && casey.correction)],
    ["The import kept six people and the correction.", state.imports.length > 0 && Boolean(casey.correction)],
    ["Evan’s missing score is 6, not zero.", signal.score === 6],
    ["The three-way tie has a written decision.", Boolean(local.decision)],
    ["One winner is saved on each track.", state.awards.length === 2],
    ["The approved report is 6, 5, 10, and 2.", state.reportApproved && c.registrations === 6 && c.submitted === 5 && c.reviews === 10 && c.awards === 2],
  ];
}

function route() {
  const hash = (location.hash || "#/welcome").replace("#/", "");
  return hash.split("?")[0] || "welcome";
}

function shell(title, kicker, body) {
  const current = currentEvent();
  return `<div class="wrap">
    <div class="kicker">${esc(kicker)}</div>
    <h1 class="page-title">${esc(title)}</h1>
    <p class="sub">${esc(current.name)} · ${esc(current.when)} · ${esc(current.where)}. Sample operations, not a live roster. <a href="https://www.mlh.com/seasons/2026/events">2026 season</a></p>
    <div class="subnav">
      ${["event", "hq", "check-in", "workshops", "submissions", "judging", "winners", "hardware", "report", "host", "test"].map((id) => `<a href="#/${id}">${esc(label(id))}</a>`).join("")}
    </div>
    ${body}
  </div>`;
}
function label(id) {
  return {
    event: "Event", hq: "Desk", "check-in": "Check-in", workshops: "Workshops", submissions: "Submissions",
    judging: "Judging", winners: "Winners", hardware: "Hardware", report: "Report", host: "Host", test: "Rehearsal",
  }[id] || id;
}
function panel(title, body) {
  return `<section class="panel"><h2>${esc(title)}</h2>${body}</section>`;
}
function btn(action, text, kind) {
  return `<button class="btn ${kind || "btn-navy"} btn-inline" data-act="${esc(action)}">${esc(text)} <span>→</span></button>`;
}

const views = {
  welcome() {
    return `<div class="narrow">
      <div class="lockup"><span class="hq">OrganizerHQ</span><span class="mascot"><span class="r">D</span><span class="b">u</span><span class="y">c</span>ky</span></div>
      <h1>Welcome back</h1>
      <div class="card">
        <label class="field"><span>Rehearsal role</span>
          <select id="role">${[["coach", "Coach"], ["organizer", "Organizer"], ["hcm", "HCM"], ["judge", "Judge"], ["hacker", "Hacker"]].map(([role, label]) => `<option value="${role}" ${state.role === role ? "selected" : ""}>${label}</option>`).join("")}</select>
        </label>
        <p class="lede" style="text-align:left">OrganizerHQ Ducky is the desk for every event on the 2026 season: campus, high school, diversity, and Global Hack Week. Ducky the Debugger is the mascot. This page does not take an MLH password. The role only changes what this rehearsal shows.</p>
        <a class="btn btn-navy" href="#/season" id="enter">Open the 2026 season <span>→</span></a>
        <p class="or">or stay with the sample desk</p>
        <a class="btn btn-line" href="#/test">Rehearse check-in through awards <span>→</span></a>
      </div>
    </div>`;
  },
  names() {
    return `<div class="wrap"><div class="kicker">Names</div><h1 class="page-title">Ten names in the league voice</h1>
      <p class="sub">Short, operational, and at home next to a season schedule. This desk uses OrganizerHQ Ducky.</p>
      <div class="names" style="margin-top:18px">${NAMES.map(([name, line, chosen], index) => `<article><strong>${index + 1}. ${esc(name)}</strong>${chosen ? `<span class="chosen">This desk</span>` : ""}<p>${esc(line)}</p></article>`).join("")}</div></div>`;
  },
  season() {
    const tags = ["All", "In-Person", "Digital", "High School", "Diversity"];
    const list = EVENTS.filter((item) => state.filter === "All" || item.tags.includes(state.filter));
    return `<div class="wrap">
      <div class="kicker">Season</div>
      <h1 class="page-title">2026</h1>
      <p class="sub">Find the event, then run the desk. This is the public <a href="https://www.mlh.com/seasons/2026/events">2026 season schedule</a>: campus hackathons, high school events, diversity events, and Global Hack Weeks. Hack Days stay in OrganizerHQ.</p>
      <div class="filters">${tags.map((tag) => `<button data-filter="${esc(tag)}" class="${state.filter === tag ? "on" : ""}">${esc(tag)}</button>`).join("")}</div>
      <div style="margin-top:14px">${list.map((item) => `<button class="event" data-event="${esc(item.id)}"><div class="when">${esc(item.when)}</div><div><strong>${esc(item.name)}</strong><em>${esc(item.where)}</em></div><div class="pills">${item.tags.map((tag) => `<span class="pill">${esc(tag)}</span>`).join("")}</div></button>`).join("")}</div>
    </div>`;
  },
  event() {
    const current = currentEvent();
    return `<div class="wrap">
      <div class="kicker">Event</div>
      <h1 class="page-title">${esc(current.name)}</h1>
      <p class="sub">${esc(current.when)} · ${esc(current.where)} · ${current.tags.map(esc).join(" · ")}</p>
      <div class="stats">
        <div class="stat panel"><span>Register</span><b>1</b></div>
        <div class="stat panel"><span>Check in</span><b>2</b></div>
        <div class="stat panel"><span>Submit</span><b>3</b></div>
      </div>
      <div class="grid-2">
        ${panel("About", "<p>A registration, a scan, and a project are three different facts. The sample roster below is for rehearsal on every season event. It is not that event’s live list.</p>")}
        ${panel("Challenges", "<p><strong>Organizer tools</strong> is the local track. <strong>Best use of Gemini</strong> is the partner track. A fit score does not submit the project.</p><p><a href='#/submissions'>Manage submissions</a></p>")}
      </div>
    </div>`;
  },
  hq() {
    const c = counts();
    return shell("Who owns the next step", "Organizers", `
      <div class="stats">
        <div class="stat panel"><span>Registrations</span><b>${c.registrations}</b></div>
        <div class="stat panel"><span>Checked in</span><b>${c.checkedIn}</b></div>
        <div class="stat panel"><span>Submitted</span><b>${c.submitted}</b></div>
        <div class="stat panel"><span>Awards</span><b>${c.awards}</b></div>
      </div>
      <div class="grid-2">
        ${panel("Planning", `<ul>${state.tasks.map((task) => `<li><strong>${esc(task[0])}</strong> ${esc(task[1])}</li>`).join("")}</ul>`)}
        ${panel("Season, not a single Hack Day", "<p>The same desk opens for HackDavis, LA Hacks, a Global Hack Week, or a high school weekend. The schedule is the season. The sample roster is how a coach rehearses before a live import.</p>")}
      </div>`);
  },
  "check-in"() {
    const rows = state.role === "judge" ? [] : state.role === "hacker" ? state.people.filter((item) => item.id === "ppl_avery") : state.people;
    return shell("Scan, then stop", "Check-in", `
      <div class="grid-2">
        ${panel(state.role === "judge" ? "No roster on a judge slate" : "Roster", rows.length ? `<table><tr><th>Name</th><th>Scan</th></tr>${rows.map((item) => `<tr><td>${esc(item.name)}${state.role === "coach" ? `<div class="lede">${esc(item.email)}</div>` : ""}${item.correction ? `<div>Correction: ${esc(item.correction)}</div>` : ""}</td><td>${item.checkedInAt ? "Checked in" : "Not scanned"}</td></tr>`).join("")}</table>` : "<p>Priya’s sign-in does not include the attendance list.</p>")}
        ${panel("Correct, then import again", `<div class="row-actions">${btn("correct", "Correct Casey Nguyen")}${btn("import", "Import again", "btn-line")}</div><ul>${state.imports.map((item) => `<li>${esc(item)}</li>`).join("") || "<li>No import yet.</li>"}</ul>`)}
      </div>`);
  },
  workshops() {
    return shell("Seats, then a waitlist", "Workshops", `<div class="grid-2">${state.workshops.map((item) => panel(item.title, `<p>${item.seats.length} / ${item.capacity} seats${item.wait.length ? ` · ${item.wait.length} waiting` : ""}</p><p>${[...item.seats, ...item.wait].map((id) => esc(nameOf(id))).join(", ")}</p>`)).join("")}</div>`);
  },
  partners() {
    const benefit = state.benefits[0];
    return shell("One claim record", "Partners", `
      <div class="grid-2">
        ${panel("Gemini benefit", `${btn("issue", "Issue a simulated benefit to Avery")}<p>${benefit ? (state.role === "coach" ? `Record ${benefit.id}. Simulated code ${benefit.code}.` : `Record ${benefit.id}. The code stays with the coach.`) : "Nothing issued yet."}</p>`)}
        ${panel("Adapters", `<ul>${PARTNERS.map((item) => `<li><strong>${esc(item[1])}</strong> · ${esc(item[2])}. ${esc(item[3])}</li>`).join("")}</ul>`)}
      </div>`);
  },
  submissions() {
    const rows = visibleProjects();
    return shell("A receipt is the submission", "Challenges", panel("Projects", `<table><tr><th>Project</th><th>Status</th><th>Receipt</th></tr>${rows.map((item) => `<tr><td>${esc(item.name)}${item.fitLocked ? " · fit locked" : ""}</td><td>${esc(item.status)}</td><td>${item.receipt ? esc(item.receipt) : "Draft only"}</td></tr>`).join("")}</table>`));
  },
  judging() {
    const blocks = ["local", "partner"].map((trackId) => {
      const info = board(trackId);
      const title = trackId === "local" ? "Organizer tools" : "Best use of Gemini";
      if (state.role === "judge" && trackId === "partner") return "";
      return panel(title, `<p>${info.blocked ? esc(info.reason) + "." : info.tie ? "Tied at the top. A written decision is required." : "Ready for the track owner."}</p>
        <table><tr><th>Project</th><th>Room</th><th>Mean</th></tr>${info.rows.map((row) => `<tr><td>${esc(row.name)}</td><td>${row.attendance ? "In" : "Missing scan"}</td><td>${row.mean === null ? "—" : row.mean}</td></tr>`).join("")}</table>
        ${trackId === "local" ? `<div class="row-actions">${btn("six", "Record Evan’s 6")}</div><label class="field"><span>Tie decision</span><input id="tie" type="text" value="Judges preferred the clearer check-in story."></label><div class="row-actions">${btn("tie", "Save tie decision for Lantern", "btn-line")}</div>` : ""}
        <div class="row-actions">${btn("confirm-" + trackId, "Confirm winner")}</div>`);
    }).join("");
    return shell("Blank is not zero", "Judging", `<p class="sub">League formula, 175 projects, 3 reviews, 4 minutes, 120 minutes: 18 judges. This rehearsal uses two reviews so the sample can close.</p><div class="grid-2">${blocks}</div>`);
  },
  winners() {
    const lines = state.gallery === "public"
      ? state.projects.filter((item) => item.status === "submitted").map((item) => `<li>${esc(item.name)}${state.awards.some((award) => award.projectId === item.id) ? " · Winner" : ""}</li>`).join("")
      : "<li>The public list stays hidden while judging is open.</li>";
    return shell(state.gallery === "public" ? "Winners announced" : "Gallery is private", "Winners", panel("Announce", `<div class="row-actions">${btn("announce", "Make the gallery public")}</div><ul>${lines}</ul>`));
  },
  hardware() {
    const ticket = state.ticket;
    const reminders = ticket.status === "closed" ? "Reminders stopped." : `Still out: ${ticket.pico} board, ${ticket.cable} cable.`;
    return shell("Ticket 001", "Hardware", panel("Returns", `<p>${esc(reminders)}</p><div class="row-actions">${btn("ret-both", "Return the board and one cable")}${btn("ret-cable", "Return one cable", "btn-line")}${btn("wait", "Sam requests a board", "btn-line")}</div><p>${state.waitlist.length ? "Waitlist: Sam Okonkwo" : "Waitlist is empty."}</p>`));
  },
  report() {
    const c = counts();
    return shell(state.reportApproved ? "Approved" : "Waiting on the coach", "Report", `
      <div class="stats">
        <div class="stat panel"><span>Registrations</span><b>${c.registrations}</b></div>
        <div class="stat panel"><span>Final projects</span><b>${c.submitted}</b></div>
        <div class="stat panel"><span>Reviews</span><b>${c.reviews}</b></div>
        <div class="stat panel"><span>Awards</span><b>${c.awards}</b></div>
      </div>
      ${panel("Coach notes", `<p>${state.role === "coach" || state.role === "hcm" ? esc(state.notes) : "Notes are hidden for this role."}</p><div class="row-actions">${btn("approve", "Approve report")}</div>`)}`);
  },
  host() {
    return shell("One assistant, three rooms", "Host", `
      <div class="grid-2">
        ${panel("Ask", `<div class="row-actions">${btn("ask-discord-code", "Discord · send a Gemini code", "btn-line")}${btn("ask-slack-email", "Slack · Casey’s email", "btn-line")}${btn("ask-hq", "Desk · who still needs a scan", "btn-line")}</div>`)}
        ${panel("Coach queue", state.discord.map((item, index) => `<p><strong>${esc(item.q)}</strong><br>${esc(item.draft)} · ${esc(item.status)}</p>${item.status === "queued" ? `<div class="row-actions">${btn("ok-" + index, "Approve")}${btn("no-" + index, "Reject", "btn-line")}</div>` : ""}`).join("") || "<p>No questions waiting.</p>")}
      </div>
      ${panel("Channel", `<ul>${state.discordPublic.map((line) => `<li>${esc(line)}</li>`).join("")}</ul>`)}`);
  },
  system() {
    return shell("Every partner has a box", "System", panel("What is live", `<p>SpaceXSI is real: Cursor and Grok built OrganizerHQ Ducky. The season list is the public 2026 page. Every other adapter is a labeled fixture.</p><ul>${PARTNERS.map((item) => `<li><strong>${esc(item[1])}</strong> · ${esc(item[2])}</li>`).join("")}</ul>`));
  },
  claims() {
    return shell("Create the accounts yourself", "Claims", panel("Public signup paths", "<ul><li><a href='https://www.mlh.com/events/prizes'>Prize directory</a></li><li><a href='https://aistudio.google.com/'>Gemini</a></li><li><a href='https://mlh.link/digitalocean-signup'>DigitalOcean</a></li><li><a href='https://mlh.link/presage-signup'>Presage</a></li><li><a href='https://www.mlh.com/developers'>MyMLH developers</a></li></ul><p>Slack and Outlook were not opened from here. Do not paste a key into chat.</p>"));
  },
  test() {
    const items = checks();
    const passed = items.filter((item) => item[1]).length;
    return shell(passed + " of " + items.length + " checks", "Rehearsal", `<ol class="panel">${items.map((item) => `<li><span class="${item[1] ? "pass" : "wait"}">${item[1] ? "PASS" : "NOT YET"}</span> ${esc(item[0])}</li>`).join("")}</ol>
      <p class="sub"><a href="#/check-in">Check-in</a>, then <a href="#/judging">Judging</a>, then <a href="#/winners">Winners</a>, then <a href="#/report">Report</a>. Reset from Sign in if you want the fixture back.</p>`);
  },
};

function render() {
  const name = route();
  document.title = (name === "event" ? currentEvent().name : "OrganizerHQ Ducky") + " · 2026 Season";
  const view = views[name] || views.welcome;
  document.getElementById("app").innerHTML = view();
  const flash = document.getElementById("flash");
  flash.hidden = !state.flash;
  flash.textContent = state.flash || "";
  document.querySelectorAll("#nav a").forEach((link) => {
    link.classList.toggle("active", link.dataset.route === name);
  });
  const role = document.querySelector("#role");
  if (role) {
    role.value = state.role;
    role.addEventListener("change", () => {
      state.role = role.value;
      save();
    });
  }
  const enter = document.querySelector("#enter");
  if (enter) enter.addEventListener("click", () => { state.role = document.querySelector("#role").value; save(); });
}

document.body.addEventListener("click", (event) => {
  const filter = event.target.closest("[data-filter]");
  if (filter) {
    state.filter = filter.dataset.filter;
    save();
    render();
    return;
  }
  const chosen = event.target.closest("[data-event]");
  if (chosen) {
    state.eventId = chosen.dataset.event;
    state.flash = currentEvent().name + " is the open event. Sample operations are ready.";
    document.title = currentEvent().name + " · OrganizerHQ Ducky";
    save();
    location.hash = "#/event";
    return;
  }
  const act = event.target.closest("[data-act]");
  if (!act) return;
  const id = act.dataset.act;
  if (id === "correct") correctCasey();
  else if (id === "import") reimport();
  else if (id === "six") recordSix();
  else if (id === "tie") saveTie();
  else if (id === "confirm-local") confirm("local");
  else if (id === "confirm-partner") confirm("partner");
  else if (id === "announce") announce();
  else if (id === "approve") approve();
  else if (id === "issue") issue();
  else if (id === "ret-both") ret("both");
  else if (id === "ret-cable") ret("cable");
  else if (id === "wait") {
    if (!state.waitlist.includes("ppl_sam")) state.waitlist.push("ppl_sam");
    say("The last board is already out. Sam is on the waitlist.");
  } else if (id === "ask-discord-code") askHost("discord", "Can you send me a Gemini code?");
  else if (id === "ask-slack-email") askHost("slack", "What is Casey's email?");
  else if (id === "ask-hq") askHost("hq", "Who still needs a scan?");
  else if (id.startsWith("ok-")) resolveQueue(Number(id.slice(3)), "approved");
  else if (id.startsWith("no-")) resolveQueue(Number(id.slice(3)), "rejected");
});

document.body.addEventListener("click", (event) => {
  if (event.target.closest("[data-reset]")) reset();
});

window.addEventListener("hashchange", render);
document.querySelector(".signin").addEventListener("click", () => {});
document.querySelector(".brand").insertAdjacentHTML("beforeend", "");
const resetLink = document.createElement("button");
resetLink.className = "signin";
resetLink.textContent = "Reset";
resetLink.style.marginLeft = "12px";
resetLink.addEventListener("click", reset);
document.querySelector(".signin").after(resetLink);
if (!location.hash) location.hash = "#/welcome";
render();
